## FILE: backend/seed_data.py

import os
import sys
from datetime import datetime, timedelta
from app import app, db, Donor, Donation

def seed_database():
    """Populate database with demo data"""
    with app.app_context():
        # Clear existing data
        Donation.query.delete()
        Donor.query.delete()
        
        # Create sample donors
        donors_data = [
            {'name': 'John Smith', 'email': 'john@example.com', 'phone': '+1-555-0101', 'organization': 'Tech Corp'},
            {'name': 'Sarah Johnson', 'email': 'sarah@example.com', 'phone': '+1-555-0102', 'organization': 'Healthcare Inc'},
            {'name': 'Michael Chen', 'email': 'michael@example.com', 'phone': '+1-555-0103', 'organization': 'Education Foundation'},
            {'name': 'Emily Rodriguez', 'email': 'emily@example.com', 'phone': '+1-555-0104', 'organization': 'Global Aid'},
            {'name': 'David Thompson', 'email': 'david@example.com', 'phone': '+1-555-0105', 'organization': 'Community Development'},
        ]
        
        donors = []
        for data in donors_data:
            donor = Donor(**data)
            donors.append(donor)
            db.session.add(donor)
        
        db.session.commit()
        
        # Create sample donations
        donation_amounts = [500, 1000, 250, 5000, 2500, 750, 1500, 3000, 1200, 2000]
        
        for i, amount in enumerate(donation_amounts):
            donation = Donation(
                donor_id=donors[i % len(donors)].id,
                amount=amount,
                donation_date=datetime.utcnow() - timedelta(days=i*7),
                notes=f'Sample donation #{i+1}'
            )
            db.session.add(donation)
        
        db.session.commit()
        print("✅ Database seeded successfully!")
        print(f"   - Created {len(donors)} donors")
        print(f"   - Created {len(donation_amounts)} donations")

if __name__ == '__main__':
    seed_database()