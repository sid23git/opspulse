process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key';

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Service = require('../src/models/Service');
const Incident = require('../src/models/Incident');

const TEST_URI = process.env.TEST_MONGO_URI || 'mongodb://localhost:27017/opspulse_test';

describe('OpsPulse API Integration Tests', () => {
  let token;
  let serviceId;
  let incidentId;

  beforeAll(async () => {
    await mongoose.connect(TEST_URI);
    await Promise.all([
      User.deleteMany({}),
      Service.deleteMany({}),
      Incident.deleteMany({})
    ]);
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      Service.deleteMany({}),
      Incident.deleteMany({})
    ]);
    await mongoose.connection.close();
  });

  test('GET /api/health returns ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/auth/register creates a user and rejects duplicate email with 409', async () => {
    const payload = {
      name: 'Test Engineer',
      email: 'test@opspulse.dev',
      password: 'password123'
    };

    const res1 = await request(app).post('/api/auth/register').send(payload);
    expect(res1.status).toBe(201);
    expect(res1.body.token).toBeDefined();
    expect(res1.body.user.email).toBe('test@opspulse.dev');
    token = res1.body.token;

    const res2 = await request(app).post('/api/auth/register').send(payload);
    expect(res2.status).toBe(409);
    expect(res2.body.success).toBe(false);
  });

  test('POST /api/auth/login (case-insensitive) and GET /api/auth/me enforce JWT auth', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'TEST@OPSPULSE.DEV', password: 'password123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeDefined();

    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    const authMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(authMe.status).toBe(200);
    expect(authMe.body.user.email).toBe('test@opspulse.dev');
  });

  test('POST /api/services requires auth, creates service, and blocks duplicate name with 409', async () => {
    const payload = {
      name: 'Payment API',
      description: 'Core checkout and billing service',
      environment: 'Production'
    };

    const unauth = await request(app).post('/api/services').send(payload);
    expect(unauth.status).toBe(401);

    const created = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('Operational');
    serviceId = created.body._id;

    const dup = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    expect(dup.status).toBe(409);
  });

  test('PATCH /api/services/:id returns 400 on invalid MongoDB ObjectId', async () => {
    const res = await request(app)
      .patch('/api/services/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Updated' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/incidents (Critical) automatically sets linked Service to Major Outage', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Gateway Timeout Spike',
        description: '504 responses exceeding 40% across checkout endpoints',
        service: serviceId,
        severity: 'Critical'
      });

    expect(res.status).toBe(201);
    expect(res.body.updates).toHaveLength(1);
    incidentId = res.body._id;

    const servicesRes = await request(app).get('/api/services');
    const updatedService = servicesRes.body.find((s) => s._id === serviceId);
    expect(updatedService.status).toBe('Major Outage');
  });

  test('GET /api/incidents filters by severity and search query', async () => {
    const res = await request(app).get('/api/incidents?severity=Critical&search=Timeout');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Gateway Timeout Spike');
  });

  test('POST /api/incidents/:id/updates resolves incident, computes duration, and restores Service to Operational', async () => {
    const res = await request(app)
      .post(`/api/incidents/${incidentId}/updates`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'Rolled back deployment v2.4.1; latency back to normal',
        status: 'Resolved'
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Resolved');
    expect(res.body.resolvedAt).toBeDefined();
    expect(res.body.durationMinutes).toBeGreaterThanOrEqual(1);
    expect(res.body.updates).toHaveLength(2);

    const servicesRes = await request(app).get('/api/services');
    const restoredService = servicesRes.body.find((s) => s._id === serviceId);
    expect(restoredService.status).toBe('Operational');
  });

  test('GET /api/dashboard/stats returns accurate aggregated metrics', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    expect(res.status).toBe(200);
    expect(res.body.totalServices).toBe(1);
    expect(res.body.operationalPct).toBe(100);
    expect(res.body.activeIncidents).toBe(0);
    expect(res.body.resolvedIncidents).toBe(1);
    expect(res.body.avgResolutionTime).toBeGreaterThanOrEqual(1);
  });

  test('DELETE /api/services/:id deletes service and cascades linked incidents', async () => {
    const delRes = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    const incidentsRes = await request(app).get('/api/incidents');
    expect(incidentsRes.body).toHaveLength(0);
  });

  test('Concurrent Critical + High incidents prioritize Major Outage until Critical is resolved and handle reopen', async () => {
    const svcRes = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Checkout Worker',
        description: 'Async order processing pipeline',
        environment: 'Production'
      });
    const svcId = svcRes.body._id;

    const highRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Slow DB Queries',
        description: 'Elevated read latency on orders collection',
        service: svcId,
        severity: 'High'
      });
    let svcList = await request(app).get('/api/services');
    expect(svcList.body.find((s) => s._id === svcId).status).toBe('Degraded');

    const critRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Worker Crash Loop',
        description: 'OOM kills halting all checkout workers',
        service: svcId,
        severity: 'Critical'
      });
    svcList = await request(app).get('/api/services');
    expect(svcList.body.find((s) => s._id === svcId).status).toBe('Major Outage');

    await request(app)
      .post(`/api/incidents/${critRes.body._id}/updates`)
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Memory limit increased; workers stable', status: 'Resolved' });
    svcList = await request(app).get('/api/services');
    expect(svcList.body.find((s) => s._id === svcId).status).toBe('Degraded');

    await request(app)
      .post(`/api/incidents/${highRes.body._id}/updates`)
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Added missing compound index', status: 'Resolved' });
    svcList = await request(app).get('/api/services');
    expect(svcList.body.find((s) => s._id === svcId).status).toBe('Operational');

    const reopenRes = await request(app)
      .post(`/api/incidents/${critRes.body._id}/updates`)
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Crash loop recurred under load', status: 'Investigating' });
    expect(reopenRes.status).toBe(200);
    expect(reopenRes.body.resolvedAt).toBeUndefined();
    expect(reopenRes.body.durationMinutes).toBeUndefined();
    svcList = await request(app).get('/api/services');
    expect(svcList.body.find((s) => s._id === svcId).status).toBe('Major Outage');
  });

  test('Unknown routes return structured 404 JSON error', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Route not found');
  });
});
