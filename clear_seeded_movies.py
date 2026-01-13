"""
Helper script to delete movies that were seeded from movies.csv
Run this script to remove all seeded movies from the database.
Only manually added movies will remain.
"""
from app import app, db, Movie
import csv
import os

def get_seeded_movie_titles():
    """Get list of movie titles from CSV file"""
    csv_path = os.path.join(os.path.dirname(__file__), 'movies.csv')
    titles = []
    if os.path.exists(csv_path):
        with open(csv_path, 'r', encoding='utf-8') as file:
            csv_reader = csv.DictReader(file)
            for row in csv_reader:
                titles.append(row['title'].strip())
    return titles

def clear_seeded_movies():
    """Delete all movies that match titles from CSV"""
    with app.app_context():
        seeded_titles = get_seeded_movie_titles()
        if not seeded_titles:
            print("No movies found in movies.csv")
            return
        
        print(f"Found {len(seeded_titles)} movies in CSV file")
        print("Looking for matching movies in database...")
        
        deleted_count = 0
        for title in seeded_titles:
            movies = Movie.query.filter_by(title=title).all()
            for movie in movies:
                print(f"Deleting: {movie.title} (ID: {movie.id})")
                db.session.delete(movie)
                deleted_count += 1
        
        if deleted_count > 0:
            db.session.commit()
            print(f"\nSuccessfully deleted {deleted_count} seeded movie(s)")
        else:
            print("\nNo seeded movies found in database")

if __name__ == '__main__':
    print("=" * 50)
    print("Clearing seeded movies from database...")
    print("=" * 50)
    clear_seeded_movies()
    print("=" * 50)
