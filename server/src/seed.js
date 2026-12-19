require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Service = require('./models/Service');
const Incident = require('./models/Incident');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Service.deleteMany({}),
    Incident.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash('Demo@1234', 10);
  const demoUser = await User.create({
    name: 'Siddharth Hefa',
    email: 'demo@opspulse.dev',
    passwordHash,
    role: 'admin'
  });

  const [authApi, paymentWorker, mongoCluster, stagingGateway] = await Service.create([
    {
      name: 'Auth & Identity API',
      description: 'OAuth2, JWT issuance, and session verification service',
      environment: 'Production',
      status: 'Degraded',
      owner: demoUser._id
    },
    {
      name: 'Payment Processing Worker',
      description: 'Asynchronous billing webhooks and settlement queue',
      environment: 'Production',
      status: 'Major Outage',
      owner: demoUser._id
    },
    {
      name: 'Primary MongoDB Cluster',
      description: 'Core operational replica set serving multi-region traffic',
      environment: 'Production',
      status: 'Operational',
      owner: demoUser._id
    },
    {
      name: 'Staging Preview Gateway',
      description: 'Pre-production ingress router for CI review environments',
      environment: 'Staging',
      status: 'Operational',
      owner: demoUser._id
    }
  ]);

  const twentyMinsAgo = new Date(Date.now() - 20 * 60 * 1000);
  const twoMinsAgo = new Date(Date.now() - 2 * 60 * 1000);

  await Incident.create([
    {
      title: 'Webhook Worker Queue Backlog',
      description: 'Payment settlement workers returning 503 after Redis failover.',
      service: paymentWorker._id,
      severity: 'Critical',
      status: 'Investigating',
      createdBy: demoUser._id,
      updates: [
        {
          message: 'Alert triggered: queue depth crossed 10,000 pending jobs.',
          status: 'Investigating',
          createdBy: demoUser._id,
          createdAt: new Date(Date.now() - 12 * 60 * 1000)
        }
      ]
    },
    {
      title: 'Elevated Token Verification Latency',
      description: 'P95 response time climbed from 45ms to 420ms on eu-west nodes.',
      service: authApi._id,
      severity: 'High',
      status: 'Monitoring',
      createdBy: demoUser._id,
      updates: [
        {
          message: 'Investigating elevated latency reported by API gateway.',
          status: 'Investigating',
          createdBy: demoUser._id,
          createdAt: new Date(Date.now() - 35 * 60 * 1000)
        },
        {
          message: 'Scaled auth replicas from 4 to 8; latency trending down.',
          status: 'Monitoring',
          createdBy: demoUser._id,
          createdAt: new Date(Date.now() - 10 * 60 * 1000)
        }
      ]
    },
    {
      title: 'Replica Set Election Failover',
      description: 'Brief 30-second write pause during scheduled primary step-down.',
      service: mongoCluster._id,
      severity: 'Medium',
      status: 'Resolved',
      createdAt: twentyMinsAgo,
      resolvedAt: twoMinsAgo,
      durationMinutes: 18,
      createdBy: demoUser._id,
      updates: [
        {
          message: 'Primary node step-down initiated; secondary election underway.',
          status: 'Identified',
          createdBy: demoUser._id,
          createdAt: twentyMinsAgo
        },
        {
          message: 'New primary elected and write latency returned to normal.',
          status: 'Resolved',
          createdBy: demoUser._id,
          createdAt: twoMinsAgo
        }
      ]
    }
  ]);

  console.log('Seed complete! Demo login -> demo@opspulse.dev / Demo@1234');
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
