# SugarSense - Dietary Decision Support System for Diabetic Individuals

SugarSense is a comprehensive web-based platform that helps diabetic individuals make informed food choices through barcode scanning and instant nutritional analysis with traffic-light guidance.

## Features

- 📱 **Barcode Scanning**: Scan any food product's barcode using your phone's camera
- 🚦 **Traffic-Light System**: Instant visual feedback (Green/Yellow/Red) for food safety
- 📊 **Detailed Analysis**: Complete nutritional information with glycemic index/load
- 💡 **Personalized Recommendations**: Serving size suggestions based on diabetic guidelines
- 📋 **Scan History**: Track all your scanned foods and choices
- ❤️ **Favorites**: Save frequently used products for quick access
- 📈 **Dashboard**: Visual insights into your dietary patterns
- 🔒 **Secure Authentication**: Protected user accounts with JWT

## Tech Stack

- **Frontend**: React.js, Material-UI, Framer Motion
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcrypt
- **APIs**: Open Food Facts, Nutritionix
- **Barcode Scanning**: QuaggaJS, ZXing
- **Deployment**: Docker, Docker Compose

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- npm or yarn
- Docker (optional, for containerized deployment)

## Installation

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/sugarsense.git
   cd sugarsense
   