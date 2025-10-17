## FILE: README.md

```markdown
# 🎁 DonorTrack - Simple Donation Management System

A lightweight, full-stack web application for managing donors and donations. Built for NGOs and charities to track contributions and generate reports.

## ✨ Features

- **Dashboard**: View key metrics - total donations, donor count, average donation, and top donors
- **Donor Management**: Add, edit, delete donors with contact information
- **Donation Tracking**: Record donations linked to donors with notes
- **Reports**: Summary statistics and top donor rankings
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS
- **RESTful API**: Well-structured Flask backend with CORS support

## 🛠️ Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: React with React Router
- **Database**: MySQL 8.0
- **Containerization**: Docker & Docker Compose
- **Styling**: Tailwind CSS
- **API Client**: Axios

## 📦 Prerequisites

- Docker & Docker Compose installed
- Git (optional, for cloning)

## 🚀 Quick Start

### 1. Clone/Setup Project

```bash
git clone <your-repo-url>
cd donortrack
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` if needed (defaults work for local development):

```env
DB_USER=donortrack_user
DB_PASSWORD=donortrack_pass
DB_NAME=donortrack
```

### 3. Start All Services

```bash
docker-compose up --build
```

This starts:
- **MySQL Database**: Port 3306
- **Flask API**: Port 5000 (http://localhost:5000)
- **React Frontend**: Port 3000 (http://localhost:3000)

### 4. Seed Demo Data

In a new terminal:

```bash
docker-compose exec backend python seed_data.py
```

This creates:
- 5 sample donors
- 10 sample donations

### 5. Access the Application

Open your browser: **http://localhost:3000**

## 📋 API Endpoints

### Health Check
- `GET /health` → Returns API status

### Donors
- `GET /donors` → List all donors
- `GET /donors/<id>` → Get single donor
- `POST /donors` → Create new donor
- `PUT /donors/<id>` → Update donor
- `DELETE /donors/<id>` → Delete donor

### Donations
- `GET /donations` → List all donations
- `POST /donations` → Record new donation
- `DELETE /donations/<id>` → Delete donation

### Reports
- `GET /reports` → Summary stats (total donations, donor count, top donors)

## 📁 Project Structure

```
donortrack/
├── docker-compose.yml
├── .env.example
├── .env
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── app.py              # Flask app & API routes
│   └── seed_data.py        # Demo data script
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── services/
        │   └── api.js      # Axios API client
        └── pages/
            ├── Dashboard.js
            ├── Donors.js
            └── Donations.js
```

## 🧹 Database Management

### View Database
```bash
docker-compose exec mysql mysql -u donortrack_user -p donortrack
# Password: donortrack_pass
```

### Reset Database
```bash
docker-compose down -v
docker-compose up --build
docker-compose exec backend python seed_data.py
```

## 🛑 Stop Services

```bash
docker-compose down
```

To also remove volumes (database data):

```bash
docker-compose down -v
```

## ☁️ OCI Migration Guide

This project is ready for Oracle Cloud Infrastructure deployment:

### 1. Push Docker Images to OCI Container Registry

```bash
# Login to OCIR
docker login -u <username> <region>.ocir.io

# Tag images
docker tag donortrack-backend:latest <region>.ocir.io/<tenancy>/<repo>/donortrack-backend:latest
docker tag donortrack-frontend:latest <region>.ocir.io/<tenancy>/<repo>/donortrack-frontend:latest

# Push images
docker push <region>.ocir.io/<tenancy>/<repo>/donortrack-backend:latest
docker push <region>.ocir.io/<tenancy>/<repo>/donortrack-frontend:latest
```

### 2. Migrate Database to OCI MySQL Database Service

```bash
# Dump current database
docker-compose exec mysql mysqldump -u donortrack_user -p donortrack > backup.sql

# Import to OCI MySQL (from OCI console)
# Then update connection string in app.py
```

### 3. Deploy to OCI Kubernetes Engine (OKE)

- Update `docker-compose.yml` to Kubernetes manifests
- Deploy using `kubectl apply`
- Use OCI Load Balancer for ingress

### 4. Object Storage

- Store database backups in OCI Object Storage
- Move file uploads (if added) to Object Storage

## 🔧 Development

### Backend Development
```bash
docker-compose exec backend bash
pip install -r requirements.txt
python app.py
```

### Frontend Development
```bash
docker-compose exec frontend bash
npm start
```

### View Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

## 🐛 Troubleshooting

**API not connecting to database?**
- Ensure MySQL is healthy: `docker-compose ps`
- Check logs: `docker-compose logs mysql`

**Frontend can't reach API?**
- Verify `REACT_APP_API_URL` in `.env`
- Check CORS is enabled in `app.py`

**Port already in use?**
- Change ports in `docker-compose.yml`

## 📝 License

MIT License

## 👥 Support

For issues or questions, create a GitHub issue or contact the development team.

---

**Happy tracking! 💝**
```