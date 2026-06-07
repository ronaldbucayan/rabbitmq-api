const express = require('express');
const amqp = require('amqplib');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const queue = 'test-queue';

async function sendMessage(message) {
  const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  //const connection = await amqp.connect('amqp://host.docker.internal:5672');
  const channel = await connection.createChannel();

  await channel.assertQueue('test-queue', { durable: true });

  channel.sendToQueue('test-queue', Buffer.from(JSON.stringify(message)));

  setTimeout(() => connection.close(), 500);
}


app.post('/send', async (req, res) => {
  try {
    await sendMessage(req.body);
    res.send({ success: true });
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

// app.listen(3000, '0.0.0.0', () => {
//   console.log('API running on port 3000');
// });

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('API running');
})