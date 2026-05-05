const amqp = require('amqplib');

let channel = null;

async function connect() {
  try {
    const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
    channel = await connection.createChannel();
    await channel.assertQueue('order.created', { durable: true });
    console.log('Order Service: RabbitMQ connected');
    connection.on('close', () => {
      console.warn('Order Service: RabbitMQ disconnected, retrying in 5s...');
      channel = null;
      setTimeout(connect, 5000);
    });
  } catch (err) {
    console.warn(`Order Service: RabbitMQ not available (${err.message}). Retrying in 5s...`);
    setTimeout(connect, 5000);
  }
}

function publish(queue, message) {
  if (!channel) {
    console.warn('Order Service: RabbitMQ not connected, skipping publish');
    return;
  }
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
}

module.exports = { connect, publish };
