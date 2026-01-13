from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from sqlalchemy import text
import csv
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///movies.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)
CORS(app)

# Database Models
class Movie(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    genre = db.Column(db.String(100), nullable=False)
    year = db.Column(db.Integer, nullable=False)
    initial_rating = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text, nullable=True)
    trailer_url = db.Column(db.String(500), nullable=True)
    reviews = db.relationship('Review', backref='movie', lazy=True, cascade='all, delete-orphan')

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    movie_id = db.Column(db.Integer, db.ForeignKey('movie.id'), nullable=False)
    user_name = db.Column(db.String(100), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text, nullable=True)

# Initialize database and seed data
def seed_database():
    """Seed the database with movies from CSV if table is empty"""
    if Movie.query.count() == 0:
        csv_path = os.path.join(os.path.dirname(__file__), 'movies.csv')
        if os.path.exists(csv_path):
            with open(csv_path, 'r', encoding='utf-8') as file:
                csv_reader = csv.DictReader(file)
                for row in csv_reader:
                    movie = Movie(
                        title=row['title'],
                        genre=row['genre'],
                        year=int(row['year']),
                        initial_rating=float(row['initial_rating']),
                        description=row['description']
                    )
                    db.session.add(movie)
            db.session.commit()
            print("Database seeded successfully!")

# API Routes
@app.route('/api/movies', methods=['GET'])
def get_movies():
    """
    GET /api/movies with query parameters: search, genre, sort_by
    Uses Python list comprehensions and lambda functions for filtering/sorting (not SQL)
    """
    # Step 1: Fetch ALL movies from database
    all_movies = Movie.query.all()
    
    # Step 2: Convert to list of dictionaries
    movies_list = [
        {
            'id': movie.id,
            'title': movie.title,
            'genre': movie.genre,
            'year': movie.year,
            'initial_rating': movie.initial_rating,
            'description': movie.description,
            'trailer_url': movie.trailer_url,
            'reviews': [
                {
                    'id': review.id,
                    'user_name': review.user_name,
                    'rating': review.rating,
                    'comment': review.comment
                }
                for review in movie.reviews
            ]
        }
        for movie in all_movies
    ]
    
    # Step 3: Apply Search filter using list comprehension
    search_query = request.args.get('search', '').lower()
    if search_query:
        movies_list = [
            movie for movie in movies_list
            if search_query in movie['title'].lower() or search_query in movie['description'].lower()
        ]
    
    # Step 4: Apply Genre filter using list comprehension
    genre_filter = request.args.get('genre', '')
    if genre_filter:
        movies_list = [movie for movie in movies_list if movie['genre'].lower() == genre_filter.lower()]
    
    # Step 5: Calculate average rating for each movie using list comprehension
    for movie in movies_list:
        reviews = movie['reviews']
        if reviews:
            # Calculate average using list comprehension and sum
            total_rating = sum([review['rating'] for review in reviews])
            movie['average_rating'] = round(total_rating / len(reviews), 2)
        else:
            movie['average_rating'] = movie['initial_rating']
    
    # Step 6: Apply Sort using lambda function
    sort_by = request.args.get('sort_by', '')
    sort_order = request.args.get('sort_order', 'desc')  # Default to descending
    
    if sort_by == 'rating':
        reverse = (sort_order == 'desc')
        movies_list = sorted(movies_list, key=lambda x: x['average_rating'], reverse=reverse)
    elif sort_by == 'year':
        reverse = (sort_order == 'desc')
        movies_list = sorted(movies_list, key=lambda x: x['year'], reverse=reverse)
    
    return jsonify(movies_list)

@app.route('/api/movies', methods=['POST'])
def create_movie():
    """POST /api/movies - Create a new movie"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['title', 'genre', 'year', 'initial_rating', 'description']
    if not all(key in data for key in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Validate data types and ranges
    try:
        year = int(data['year'])
        initial_rating = float(data['initial_rating'])
        
        if year < 1888 or year > 2100:  # Reasonable year range
            return jsonify({'error': 'Year must be between 1888 and 2100'}), 400
        
        if not (0 <= initial_rating <= 10):
            return jsonify({'error': 'Initial rating must be between 0 and 10'}), 400
    except (ValueError, TypeError):
        return jsonify({'error': 'Invalid year or rating format'}), 400
    
    # Create movie
    movie = Movie(
        title=data['title'].strip(),
        genre=data['genre'].strip(),
        year=year,
        initial_rating=initial_rating,
        description=data['description'].strip(),
        trailer_url=data.get('trailer_url', '').strip() or None
    )
    
    db.session.add(movie)
    db.session.commit()
    
    return jsonify({
        'message': 'Movie created successfully',
        'id': movie.id,
        'movie': {
            'id': movie.id,
            'title': movie.title,
            'genre': movie.genre,
            'year': movie.year,
            'initial_rating': movie.initial_rating,
            'description': movie.description,
            'trailer_url': movie.trailer_url
        }
    }), 201

@app.route('/api/reviews', methods=['POST'])
def create_review():
    """POST /api/reviews - Create a new review"""
    data = request.get_json()
    
    # Validate required fields
    if not all(key in data for key in ['movie_id', 'user_name', 'rating']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Validate rating range
    if not (1 <= data['rating'] <= 10):
        return jsonify({'error': 'Rating must be between 1 and 10'}), 400
    
    # Check if movie exists
    movie = Movie.query.get(data['movie_id'])
    if not movie:
        return jsonify({'error': 'Movie not found'}), 404
    
    # Create review
    review = Review(
        movie_id=data['movie_id'],
        user_name=data['user_name'],
        rating=data['rating'],
        comment=data.get('comment', '')
    )
    
    db.session.add(review)
    db.session.commit()
    
    return jsonify({'message': 'Review created successfully', 'id': review.id}), 201

@app.route('/api/movies/<int:movie_id>', methods=['PUT'])
def update_movie_trailer(movie_id):
    """PUT /api/movies/<id> - Update movie trailer URL"""
    movie = Movie.query.get(movie_id)
    if not movie:
        return jsonify({'error': 'Movie not found'}), 404
    
    data = request.get_json()
    trailer_url = data.get('trailer_url', '').strip() or None
    
    # Validate URL format (basic validation)
    if trailer_url and not (trailer_url.startswith('http://') or trailer_url.startswith('https://')):
        return jsonify({'error': 'Invalid URL format. URL must start with http:// or https://'}), 400
    
    movie.trailer_url = trailer_url
    db.session.commit()
    
    return jsonify({
        'message': 'Trailer URL updated successfully',
        'movie': {
            'id': movie.id,
            'title': movie.title,
            'trailer_url': movie.trailer_url
        }
    }), 200

@app.route('/api/movies/<int:movie_id>', methods=['DELETE'])
def delete_movie(movie_id):
    """DELETE /api/movies/<id> - Delete a movie"""
    movie = Movie.query.get(movie_id)
    if not movie:
        return jsonify({'error': 'Movie not found'}), 404
    
    db.session.delete(movie)
    db.session.commit()
    
    return jsonify({'message': 'Movie deleted successfully'}), 200

def migrate_database():
    """Add trailer_url column to existing database if it doesn't exist"""
    try:
        # Check if trailer_url column exists by trying to query it
        result = db.session.execute(text("PRAGMA table_info(movie)"))
        # Handle both SQLAlchemy 1.x and 2.x result formats
        try:
            columns = [row[1] for row in result]
        except (TypeError, IndexError):
            # Try alternative format for SQLAlchemy 2.x
            columns = [row['name'] if isinstance(row, dict) else row[1] for row in result.fetchall()]
        
        if 'trailer_url' not in columns:
            print("Adding trailer_url column to movie table...")
            db.session.execute(text('ALTER TABLE movie ADD COLUMN trailer_url VARCHAR(500)'))
            db.session.commit()
            print("Migration completed successfully!")
        else:
            print("trailer_url column already exists.")
    except Exception as e:
        print(f"Migration check: {e}")
        # If PRAGMA doesn't work, try direct ALTER TABLE with error handling
        try:
            db.session.execute(text('ALTER TABLE movie ADD COLUMN trailer_url VARCHAR(500)'))
            db.session.commit()
            print("Migration completed successfully!")
        except Exception as e2:
            # Column might already exist, which is fine
            error_str = str(e2).lower()
            if 'duplicate column' not in error_str and 'already exists' not in error_str:
                print(f"Migration warning: {e2}")
            else:
                print("trailer_url column already exists (detected via error handling).")

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        migrate_database()
        seed_database()
    app.run(debug=True, port=5000)

