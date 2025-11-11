# Sticker Generator App

A full-stack Next.js application for creating custom stickers and voting on community submissions, powered by InstantDB.

## Features

- **Sticker Creation**: Upload images or use templates, add text overlays with customization options
- **Community Gallery**: Browse all posted stickers with real-time vote counts
- **Voting System**: Upvote or downvote stickers (requires authentication)
- **User Authentication**: Sign up and login using InstantDB auth

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Database**: InstantDB
- **Styling**: CSS Modules with Tailwind CSS
- **Language**: TypeScript

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root directory:
   ```
   NEXT_PUBLIC_INSTANTDB_APP_ID=f97c1492-0618-4233-a3b6-96c05c2f3354
   ```

3. **InstantDB Schema Setup**
   In your InstantDB dashboard, create the following schema:
   - **stickers** collection:
     - `id` (auto)
     - `imageUrl` (string)
     - `title` (string, optional)
     - `createdAt` (number)
     - `createdBy` (string - user reference)
   - **votes** collection:
     - `id` (auto)
     - `stickerId` (string - reference to sticker)
     - `userId` (string - reference to user)
     - `type` (string: 'upvote' | 'downvote')
     - `createdAt` (number)

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Open Browser**
   Navigate to `http://localhost:3000`

## Project Structure

```
/app
  /browse          # Browse and vote on stickers
  /create          # Create new stickers
  /login           # User login
  /signup          # User signup
/components
  /sticker         # Sticker-related components
  /navigation      # Navigation component
  /providers       # InstantDB provider
/lib
  /instantdb       # InstantDB client and schema
/types             # TypeScript type definitions
/public
  /Assets          # Template images
```

## Usage

1. **Create a Sticker**:
   - Navigate to `/create`
   - Upload an image or select a template
   - Add text overlays and customize
   - Click "Post Sticker" to share with the community

2. **Browse Stickers**:
   - Navigate to `/browse`
   - View all community stickers
   - Vote on stickers (requires login)

3. **Authentication**:
   - Sign up at `/signup`
   - Login at `/login`
   - Authentication is required to vote

## Notes

- Images are stored as base64 data URLs in InstantDB
- For production, consider using a dedicated image storage service (Cloudinary, S3)
- Real-time updates are handled automatically via InstantDB subscriptions

