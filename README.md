# Game of Thrones Explorer

A web application for exploring the world of Game of Thrones, including characters, houses, and lore from the popular series.

## Features

- Browse characters from the Game of Thrones universe
- Explore noble houses and their relationships
- Discover locations and key events from the series
- Search functionality for quick access to information

## Technologies Used

- Frontend: React + Vite (specify which one)
- Backend: Node.js + Express
- API: RESTful API architecture with BFF (Backend for Frontend) pattern

## Installation

### Prerequisites

- Node.js (v18 or later)
- npm (v8 or later)
- Docker and Docker Compose (for containerized setup)

### Local Setup

1. Clone the repository:

    ```bash
    git clone https://github.com/kionguyen/game-of-thrones-explorer.git
    cd game-of-thrones-explorer
    ```

2. Go to the `bff` directory:

    ```bash
    cd bff
    ```

3. Install dependencies:

    ```bash
    npm install
    ```

4. Configure environment variables:

    ```bash
    cp .env.example .env.dev
    # Edit .env.dev file with your configuration
    ```

5. Start the development server:

    ```bash
    npm run dev
    ```

6. Open another terminal and go to the `web` directory:

    ```bash
    cd ../web
    ```

7. Install dependencies:

    ```bash
    npm install
    ```

8. Configure environment variables:

    ```bash
    cp .env.example .env.dev
    # Edit .env.dev file with your configuration
    ```

9. Start the frontend development server:

    ```bash
    npm run dev
    ```

10. The application should be available at `http://localhost:5173`

### Docker Setup

1. Build and start the containers:

    ```bash
     docker-compose -f ./docker-compose.dev.yml up -d
    ```

2. The application should be available at `http://localhost:5173`

## Usage

After starting the application, navigate to `http://localhost:5173` in your web browser to start exploring the Game of Thrones universe.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
