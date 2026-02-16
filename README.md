# ceg4110-team8
Introduction to Software Engineering at WSU, Team 8

M365 Link: https://raidermailwright-my.sharepoint.com/:f:/g/personal/rynders_3_wright_edu/IgAbQ0Juc-SFTpipUr1uxx5hAW4GGssGayn81lXuOfafbEQ?e=LJdPQJ

[Weekly Reports](weekly-reports)


## Prerequisites
The following must be installed for the frontend and backend:

1. Node.js version 20, (https://nodejs.org/en/download), once done run a `ng version` inside a terminal to ensure it installed properly. Tip: Make sure to `add to PATH` when going through the install.

2. Docker Desktop, (https://www.docker.com/products/docker-desktop/).

3. Git (if you dont already have Git this will be for cloning the repo), (https://git-scm.com/install/windows).

## Frontend Setup

1. Open your preferred terminal and navigate to the frontend folder, `cd frontend` add the necessary directorys to the cd command.

2. For first time setup, cd into the `app` directory that is inside the `frontend` directory and run `npm install`. This should create a `node_modules` folder inside app.

3. Before starting any containers, make sure you have docker desktop open and running.

4. cd back into the `frontend` directory and run the following command within your terminal `docker compose up --build`. 

5. Once the container has built, and you see it running inside docker desktop (container has a green circle by its name) you NO longer need your terminal open. From there you can start and stop the `frontend` container from docker desktop.

6. Once the container is fully started and the port is loaded, navigate to `http://localhost:4200` to see the web app.

7. Any changes you make in frontend/app/src will automatically reload in the browser.

## Backend Setup

1. Open your preferred terminal and navigate to the backend folder, `cd backend` add the necessary directorys to the cd command.

2. Create a `.env` file within the `backend/` directory and populate it with the following.
    ```
    # Database connection
    POSTGRES_DB_URI=postgresql://authenticator:mysecretpassword@postgres:5432/app_db

    # JWT for auth
    PGREST_JWT_SECRET=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
    PGREST_JWT_ISSUER=auth-service
    ```


3. Ensure docker desktop is open and running.

4. Start the backend container with the following command while in the backend directory, `docker compose up --build`.

5. Similar to the frontend, once the container is built and running within docker desktop, you can close the terminal.

6. In your browser, navigate to `http:/localhost:5000/api/health`, and you should see the health message to confirm the backend is up and operational.

7. The backend container must be running before using frontend features that call the API.

## Compose Setup

1. Open your preferred terminal in the root directory of the project.

2. To build the whole project, use:
```bash
docker compose up --build
```
3. To compose-down the whole project, use:
- To keep the database
```bash
docker compose down
```
- To destroy the database
```bash
docker compose down -v
```

