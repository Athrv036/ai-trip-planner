# AI Trip Planner

A responsive website that uses AI to generate comprehensive travel itineraries based on user preferences.

## Features

- Responsive design optimized for both desktop and mobile devices
- Comprehensive travel input form with validation
- AI-powered itinerary generation
- Detailed itineraries with flights, accommodations, activities, dining, and transportation
- User account management
- Save, print, and share functionality
- Interactive itinerary display with booking links

## Technologies Used

- Frontend: HTML, CSS, JavaScript, Bootstrap 5
- Backend: Node.js, Express.js
- View Engine: EJS
- AI Integration: Custom AI service for itinerary generation

## Installation

1. Clone the repository
```
git clone https://github.com/yourusername/ai-trip-planner.git
cd ai-trip-planner
```

2. Install dependencies
```
npm install
```

3. Create a .env file in the root directory with the following variables:
```
PORT=3000
AI_API_KEY=your_api_key_here
```

4. Start the server
```
npm start
```

5. For development with auto-reload:
```
npm run dev
```

## Project Structure

- `/public` - Static assets (CSS, JS, images)
- `/views` - EJS templates
- `/routes` - Express routes
- `/controllers` - Business logic
- `/models` - Data models

## Deployment

The application can be deployed to any Node.js hosting service like Heroku, Vercel, or AWS.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
