## FILE: backend/app.py

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Database Configuration
db_host = os.getenv('DB_HOST', 'localhost')
db_user = os.getenv('DB_USER', 'donortrack_user')
db_password = os.getenv('DB_PASSWORD', 'donortrack_pass')
db_name = os.getenv('DB_NAME', 'donortrack')
db_port = os.getenv('DB_PORT', '3306')

app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Models
class Donor(db.Model):
    __tablename__ = 'donors'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    organization = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    donations = db.relationship('Donation', backref='donor', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'organization': self.organization,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'total_donated': sum(d.amount for d in self.donations)
        }

class Donation(db.Model):
    __tablename__ = 'donations'
    
    id = db.Column(db.Integer, primary_key=True)
    donor_id = db.Column(db.Integer, db.ForeignKey('donors.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    donation_date = db.Column(db.DateTime, default=datetime.utcnow)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'donor_id': self.donor_id,
            'donor_name': self.donor.name if self.donor else None,
            'amount': self.amount,
            'donation_date': self.donation_date.isoformat() if self.donation_date else None,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Health Check
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'message': 'DonorTrack API is running'}), 200

# Donor Routes
@app.route('/donors', methods=['GET'])
def get_donors():
    try:
        donors = Donor.query.all()
        return jsonify([d.to_dict() for d in donors]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/donors/<int:donor_id>', methods=['GET'])
def get_donor(donor_id):
    try:
        donor = Donor.query.get(donor_id)
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        return jsonify(donor.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/donors', methods=['POST'])
def add_donor():
    try:
        data = request.get_json()
        
        if not data or 'name' not in data or 'email' not in data:
            return jsonify({'error': 'Name and email are required'}), 400
        
        existing = Donor.query.filter_by(email=data['email']).first()
        if existing:
            return jsonify({'error': 'Donor with this email already exists'}), 409
        
        donor = Donor(
            name=data['name'],
            email=data['email'],
            phone=data.get('phone'),
            organization=data.get('organization')
        )
        
        db.session.add(donor)
        db.session.commit()
        
        return jsonify(donor.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/donors/<int:donor_id>', methods=['PUT'])
def update_donor(donor_id):
    try:
        donor = Donor.query.get(donor_id)
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        data = request.get_json()
        donor.name = data.get('name', donor.name)
        donor.phone = data.get('phone', donor.phone)
        donor.organization = data.get('organization', donor.organization)
        
        db.session.commit()
        return jsonify(donor.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/donors/<int:donor_id>', methods=['DELETE'])
def delete_donor(donor_id):
    try:
        donor = Donor.query.get(donor_id)
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        db.session.delete(donor)
        db.session.commit()
        
        return jsonify({'message': 'Donor deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Donation Routes
@app.route('/donations', methods=['GET'])
def get_donations():
    try:
        donations = Donation.query.order_by(Donation.created_at.desc()).all()
        return jsonify([d.to_dict() for d in donations]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/donations', methods=['POST'])
def add_donation():
    try:
        data = request.get_json()
        
        if not data or 'donor_id' not in data or 'amount' not in data:
            return jsonify({'error': 'Donor ID and amount are required'}), 400
        
        donor = Donor.query.get(data['donor_id'])
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        donation = Donation(
            donor_id=data['donor_id'],
            amount=data['amount'],
            notes=data.get('notes')
        )
        
        db.session.add(donation)
        db.session.commit()
        
        return jsonify(donation.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/donations/<int:donation_id>', methods=['DELETE'])
def delete_donation(donation_id):
    try:
        donation = Donation.query.get(donation_id)
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        db.session.delete(donation)
        db.session.commit()
        
        return jsonify({'message': 'Donation deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Reports Route
@app.route('/reports', methods=['GET'])
def get_reports():
    try:
        total_donations = db.session.query(db.func.sum(Donation.amount)).scalar() or 0
        donor_count = Donor.query.count()
        donation_count = Donation.query.count()
        
        top_donors = db.session.query(
            Donor.id,
            Donor.name,
            db.func.sum(Donation.amount).label('total')
        ).join(Donation).group_by(Donor.id).order_by(db.desc('total')).limit(5).all()
        
        top_donors_list = [
            {'donor_id': d[0], 'name': d[1], 'total': float(d[2])}
            for d in top_donors
        ]
        
        return jsonify({
            'total_donations': float(total_donations),
            'donor_count': donor_count,
            'donation_count': donation_count,
            'top_donors': top_donors_list
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Initialize Database
def init_db():
    with app.app_context():
        db.create_all()
        print("Database initialized!")

if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=False)
