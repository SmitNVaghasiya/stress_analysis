# Load Testing Guide

This guide explains how to test the capacity of your stress analysis application.

## Prerequisites

1. Make sure your backend server is running
2. Install Node.js (if not already installed)

## Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies for the load testing script:
   ```bash
   npm install axios
   ```

## Running Load Tests

### Quick Test (Light Load)
```bash
node load-test.js
```

### Predefined Test Scenarios

1. **Light Load Test** (50 requests, 5 concurrent):
   ```bash
   npm run test:light
   ```

2. **Medium Load Test** (200 requests, 10 concurrent):
   ```bash
   npm run test:medium
   ```

3. **Heavy Load Test** (500 requests, 20 concurrent):
   ```bash
   npm run test:heavy
   ```

### Custom Load Test

You can customize the load test by setting environment variables:

```bash
BASE_URL=http://your-backend-url TOTAL_REQUESTS=1000 CONCURRENT_REQUESTS=50 node load-test.js
```

## Monitoring Performance

### MongoDB Atlas Monitoring
1. Log in to MongoDB Atlas
2. Navigate to your cluster
3. Check the "Metrics" tab for:
   - Connections
   - Operations
   - Disk I/O
   - CPU usage

### Render Monitoring
1. Log in to Render
2. Go to your service
3. Check the "Metrics" tab for:
   - Response times
   - Error rates
   - Memory usage
   - CPU usage

## Interpreting Results

### Success Metrics
- **Success rate**: Should be 95%+ for a healthy system
- **Response time**: Should remain consistent under load
- **Error rate**: Should be minimal

### Warning Signs
- Success rate dropping below 90%
- Response times increasing significantly
- Database connection errors
- Memory/CPU usage spiking

## Recommendations

### For 5-10k Total Responses
✅ Current setup should handle this well

### For 50-70k Total Responses
- Monitor performance regularly
- Consider upgrading Render plan if needed
- Add monitoring alerts for performance degradation

### For High Concurrent Load
- Implement a more robust caching solution (Redis)
- Consider load balancing
- Use a queue system for processing (e.g., Celery with Redis)

## Troubleshooting

### Common Issues

1. **Connection timeouts**: Increase connection pool size or timeouts
2. **Memory issues**: Monitor for memory leaks
3. **Slow responses**: Check database indexes and query performance

### Quick Fixes

1. **Increase timeouts** in `mongodb.py`:
   ```python
   serverSelectionTimeoutMS=10000,  # Increase from 5000
   socketTimeoutMS=30000  # Increase from 20000
   ```

2. **Increase pool size** in `mongodb.py`:
   ```python
   maxPoolSize=100,  # Increase from 50
   minPoolSize=20,   # Increase from 10
   ```

## Next Steps

After running the load tests:
1. Analyze the results
2. Monitor system resources during testing
3. Make adjustments based on performance
4. Re-run tests to verify improvements