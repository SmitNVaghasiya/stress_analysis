import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE")
MONGODB_COLLECTION = os.getenv("MONGODB_COLLECTION")

client = None
db = None
collection = None

def connect_to_mongodb():
    global client, db, collection
    if client is None:
        try:
            # Configure connection pooling
            client = MongoClient(
                MONGODB_URL,
                maxPoolSize=50,  # Maximum number of connections in the pool
                minPoolSize=10,  # Minimum number of connections in the pool
                maxIdleTimeMS=30000,  # Maximum idle time for connections (30 seconds)
                waitQueueTimeoutMS=5000,  # Timeout for waiting for a connection (5 seconds)
                serverSelectionTimeoutMS=5000,  # Timeout for server selection (5 seconds)
                connectTimeoutMS=10000,  # Connection timeout (10 seconds)
                socketTimeoutMS=20000  # Socket timeout (20 seconds)
            )
            db = client[MONGODB_DATABASE]
            collection = db[MONGODB_COLLECTION]
            
            # Create indexes for better performance
            create_indexes()
            
            print("Connected to MongoDB Atlas successfully with connection pooling!")
        except Exception as e:
            print(f"Error connecting to MongoDB Atlas: {e}")
            client = None
            db = None
            collection = None

def create_indexes():
    """Create indexes for better query performance"""
    try:
        # Create index on session_id for faster lookups
        collection.create_index("session_id", background=True)
        
        # Create index on timestamp for time-based queries
        collection.create_index("timestamp", background=True)
        
        # Create compound index for common query patterns
        collection.create_index([("session_id", 1), ("timestamp", -1)], background=True)
        
        # Create text index for search functionality
        collection.create_index([("$**", "text")], background=True)
        
        # Create indexes for admins collection
        admins_collection = db["admins"]
        admins_collection.create_index("email", unique=True, background=True)
        admins_collection.create_index("permission_level", background=True)
        
        print("MongoDB indexes created successfully!")
    except Exception as e:
        print(f"Error creating MongoDB indexes: {e}")

def get_collection():
    if collection is None:
        connect_to_mongodb()
    return collection

def close_mongodb_connection():
    global client
    if client:
        client.close()
        client = None
        print("MongoDB connection closed.")

# Ensure connection is established when module is imported
connect_to_mongodb()
