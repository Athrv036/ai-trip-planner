# AI Trip Planner Deployment Guide

This guide provides instructions for deploying the AI Trip Planner application to various hosting platforms.

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Git

## Preparing for Deployment

1. Ensure all dependencies are listed in package.json
2. Set up environment variables
3. Configure the application for production

## Deployment Options

### Option 1: Heroku Deployment

1. Create a Heroku account at [heroku.com](https://heroku.com)
2. Install the Heroku CLI
   ```
   npm install -g heroku
   ```
3. Login to Heroku
   ```
   heroku login
   ```
4. Create a new Heroku app
   ```
   heroku create ai-trip-planner
   ```
5. Add a Procfile to the root directory with the following content:
   ```
   web: node server.js
   ```
6. Set environment variables
   ```
   heroku config:set AI_API_KEY=your_api_key_here
   ```
7. Deploy the application
   ```
   git push heroku main
   ```

### Option 2: Vercel Deployment

1. Create a Vercel account at [vercel.com](https://vercel.com)
2. Install the Vercel CLI
   ```
   npm install -g vercel
   ```
3. Login to Vercel
   ```
   vercel login
   ```
4. Create a vercel.json file in the root directory with the following content:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server.js"
       }
     ]
   }
   ```
5. Deploy the application
   ```
   vercel --prod
   ```

### Option 3: AWS Elastic Beanstalk

1. Create an AWS account at [aws.amazon.com](https://aws.amazon.com)
2. Install the AWS CLI and EB CLI
3. Configure AWS credentials
4. Create a .ebextensions directory in the root of your project
5. Create a file named nodecommand.config in the .ebextensions directory with the following content:
   ```
   option_settings:
     aws:elasticbeanstalk:container:nodejs:
       NodeCommand: "npm start"
   ```
6. Initialize EB CLI
   ```
   eb init
   ```
7. Create an environment
   ```
   eb create ai-trip-planner-env
   ```
8. Deploy the application
   ```
   eb deploy
   ```

## Post-Deployment Steps

1. Verify the application is running correctly
2. Set up a custom domain (if needed)
3. Configure SSL certificates
4. Set up monitoring and logging

## Troubleshooting

- Check application logs for errors
- Verify environment variables are set correctly
- Ensure all dependencies are installed
- Check server configuration

## Maintenance

- Regularly update dependencies
- Monitor application performance
- Back up data regularly
- Implement CI/CD for automated deployments
