from sqlalchemy import create_engine
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

postgres_url = os.getenv("postgres_url")
mongo_url = os.getenv("mongo_url")

postgres_engine = create_engine(postgres_url)
mongo_client  = MongoClient(mongo_url)
mongo_db = mongo_client["hotel_db"]

home_collection = mongo_db.get_collection("home")
about_collection = mongo_db.get_collection("about")
gallery_collection = mongo_db.get_collection("gallery")
facility_collection = mongo_db.get_collection("facilities")
contact_collection = mongo_db.get_collection("contact")
terms_and_conditions_collection = mongo_db.get_collection("terms_and_conditions")
cancellation_policies_collection = mongo_db.get_collection("cancellation_policies")