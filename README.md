# Railway RxDB Service Template

A production-ready RxDB service template designed for deployment on Railway. This template provides a complete setup for building real-time, offline-first applications with RxDB.

> ⚠️ **Important**: By default, this template uses memory storage which **wipes all data on every redeploy**. For production use, set `STORAGE_TYPE=filesystem` or use an external database. See [Data Persistence & Storage](#data-persistence--storage) section for details.

## Features

- 🚀 **Railway Ready**: Pre-configured for Railway deployment
- 📦 **RxDB Integration**: Full RxDB setup with plugins
- 🔄 **Real-time Sync**: Built-in replication capabilities
- 💾 **Persistent Storage**: Filesystem storage option to survive redeploys
- 🛡️ **Security**: Helmet, CORS, and input validation
- 📊 **Health Checks**: Built-in health monitoring
- 🐳 **Docker Support**: Containerized deployment
- 📦 **Railpack Builder**: Modern build system (Nixpacks deprecated)
- 📝 **REST API**: Complete CRUD operations
- 🔧 **Environment Config**: Flexible configuration management

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Railway CLI (optional)

### Local Development

1. **Clone and install dependencies:**

   ```bash
   git clone <your-repo>
   cd railway-rxdb
   npm install
   ```

2. **Set up environment variables:**

   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Test the API:**

   ```bash
   # Health check
   curl http://localhost:3000/health

   # Get all users
   curl http://localhost:3000/api/users

   # Create a user
   curl -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d '{"id":"user1","name":"John Doe","email":"john@example.com"}'
   ```

## Railway Deployment

### Option 1: Railway Dashboard

1. **Connect your repository:**

   - Go to [Railway](https://railway.app)
   - Create a new project
   - Connect your GitHub repository

2. **Configure environment variables:**

   - Go to your service settings
   - Add the required environment variables from `env.example`

3. **Deploy:**
   - Railway will automatically detect the Node.js app
   - The service will be deployed using Railpack builder with configuration in `railway.json`

### Option 2: Railway CLI

1. **Install Railway CLI:**

   ```bash
   npm install -g @railway/cli
   ```

2. **Login and deploy:**

   ```bash
   railway login
   railway init
   railway up
   ```

3. **Set environment variables:**
   ```bash
   railway variables set NODE_ENV=production
   railway variables set DB_NAME=my_rxdb
   ```

## API Endpoints

### Health Check

- `GET /health` - Service health status

### Collection Operations

- `GET /api/:collection` - Get all documents
- `GET /api/:collection/:id` - Get document by ID
- `POST /api/:collection` - Create new document
- `PUT /api/:collection/:id` - Update document
- `DELETE /api/:collection/:id` - Delete document

### Example Usage

```bash
# Get all users
curl https://your-app.railway.app/api/users

# Create a todo
curl -X POST https://your-app.railway.app/api/todos \
  -H "Content-Type: application/json" \
  -d '{
    "id": "todo1",
    "title": "Learn RxDB",
    "description": "Complete the RxDB tutorial",
    "userId": "user1",
    "priority": "high"
  }'

# Update a todo
curl -X PUT https://your-app.railway.app/api/todos/todo1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

## Database Schema

### Users Collection

```javascript
{
  id: string (required),
  name: string (required),
  email: string (required, email format),
  age: number (0-150),
  createdAt: string (ISO date),
  updatedAt: string (ISO date)
}
```

### Todos Collection

```javascript
{
  id: string (required),
  title: string (required),
  description: string,
  completed: boolean (default: false),
  priority: 'low' | 'medium' | 'high' (default: 'medium'),
  userId: string (required),
  dueDate: string (ISO date),
  createdAt: string (ISO date),
  updatedAt: string (ISO date)
}
```

## Configuration

### Environment Variables

| Variable       | Description          | Default        |
| -------------- | -------------------- | -------------- |
| `PORT`         | Server port          | `3000`         |
| `NODE_ENV`     | Environment          | `development`  |
| `DB_NAME`      | Database name        | `railway_rxdb` |
| `STORAGE_TYPE` | Storage adapter      | `memory`       |
| `CORS_ORIGINS` | Allowed CORS origins | `*`            |
| `LOG_LEVEL`    | Logging level        | `info`         |

### Optional Variables

| Variable           | Description                  |
| ------------------ | ---------------------------- |
| `COUCHDB_URL`      | CouchDB sync URL             |
| `COUCHDB_USERNAME` | CouchDB username             |
| `COUCHDB_PASSWORD` | CouchDB password             |
| `COUCHDB_DATABASE` | CouchDB database name        |
| `REDIS_URL`        | Redis URL for multi-instance |

## Data Persistence & Storage

### ⚠️ **Important: Memory vs Filesystem Storage**

**By default, this template uses memory storage, which means:**

- ❌ **Data is lost on every redeploy**
- ❌ **Data is lost when the service restarts**
- ❌ **Not suitable for production**

### Storage Options

#### 1. **Memory Storage (Default)**

```bash
STORAGE_TYPE=memory
```

- ✅ Fast for development/testing
- ❌ Data lost on redeploy/restart
- ❌ Not persistent

#### 2. **Filesystem Storage (Recommended for Production)**

```bash
STORAGE_TYPE=filesystem
```

- ✅ Data persists across redeploys
- ✅ Data survives service restarts
- ⚠️ Limited by Railway's filesystem space
- ⚠️ Data lost if Railway recreates the container

#### 3. **External Database (Best for Production)**

For production applications, consider using:

- **PostgreSQL** with RxDB PostgreSQL adapter
- **CouchDB/Cloudant** with replication
- **MongoDB** with RxDB MongoDB adapter

### Setting Up Persistent Storage

1. **For Railway deployment with filesystem storage:**

   ```bash
   railway variables set STORAGE_TYPE=filesystem
   ```

2. **For local development:**
   ```bash
   echo "STORAGE_TYPE=filesystem" >> .env
   ```

## Advanced Features

### Multi-Instance Support

To enable multi-instance support for horizontal scaling:

1. Set `multiInstance: true` in database configuration
2. Add Redis URL environment variable
3. Deploy multiple instances

### CouchDB Sync

To enable real-time sync with CouchDB/Cloudant:

1. Set up CouchDB environment variables
2. Uncomment sync configuration in `src/index.js`
3. Deploy and test sync functionality

### Custom Schemas

Add new collections by:

1. Create schema file in `src/schemas/`
2. Export schema from `src/schemas/index.js`
3. Add collection to database initialization

## Monitoring

### Health Checks

The service includes built-in health checks:

- Endpoint: `/health`
- Checks database connectivity
- Returns service status and timestamp

### Logging

Structured logging with configurable levels:

- `error`: Error messages
- `warn`: Warning messages
- `info`: General information
- `debug`: Debug information

## Development

### Project Structure

```
railway-rxdb/
├── src/
│   ├── index.js          # Main application file
│   └── schemas/          # Database schemas
│       ├── index.js      # Schema exports
│       ├── user.js       # User schema
│       └── todo.js       # Todo schema
├── package.json          # Dependencies and scripts
├── railway.json          # Railway configuration
├── railway.toml          # Railway TOML config
├── Dockerfile           # Docker configuration
├── env.example          # Environment variables template
└── README.md            # This file
```

### Adding New Features

1. **New Collection**: Add schema and register in database
2. **New Endpoint**: Add route in `src/index.js`
3. **Middleware**: Add to Express app configuration
4. **Validation**: Add schema validation for requests

## Troubleshooting

### Common Issues

1. **Database Connection Failed**

   - Check environment variables
   - Verify database name is correct
   - Check logs for specific error messages

2. **CORS Errors**

   - Update `CORS_ORIGINS` environment variable
   - Ensure frontend URL is included

3. **Memory Issues**
   - Consider using persistent storage adapter
   - Monitor memory usage in Railway dashboard

### Debug Mode

Enable debug logging:

```bash
LOG_LEVEL=debug npm run dev
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- [RxDB Documentation](https://rxdb.info/)
- [Railway Documentation](https://docs.railway.app/)
- [Express.js Documentation](https://expressjs.com/)

---

**Happy coding! 🚀**
