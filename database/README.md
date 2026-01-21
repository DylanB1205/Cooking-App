### Database Setup
- Create production .env file:
```bash
cp default.env .env
```
- Compose up the docker images
```bash
docker compose up -d
```
- Give the container a minute to start up, and go to <a href="http://localhost:5050/login?next=/">`http://localhost:5050/login?next=/`</a>

- Login using `$PGADMIN_EMAIL` and `$PGADMIN_PASSWORD` from your .env file:
![pgadmin login page](/database/images/readme/pgadmin_login.png "Login Page")

- To interface with the database, you need to make a server:
![pgadmin add server](/database/images/readme/pgadmin_addserver.png "Add Server")

- On the "General" information page, all you need to do is set the server name. This can be anything.
![pgadmin server general](/database/images/readme/pgadmin_servergeneral.png "Server General Metadata")

- On the "Connection" page, you need to set the fields to the values from your `.env` file. Some are already set to the correct values by default:
    - `Host name/address`: `$POSTGRES_CONTAINER_NAME`
    - `Port`: `$POSTGRES_PORT`
    - `Maintenance Database`: "postgres" (default)
    - `Username`: `$POSTGRES_USERNAME`
    - `Kerberos authentication?`: OFF (default)
    - `Password`: `$POSTGRES_PASSWORD`
    - `Save password?`: ON
![pgadmin connection general](/database/images/readme/pgadmin_serverconnection.png "Server Connection Metadata")

- If successful, the sidebar of the server tab should show your server, your database, and the CANCOOK schema
![pgadmin sidebar showing server database and schema](/database/images/readme/pgadmin_serverbar.png "Server Sidebar")