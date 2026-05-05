const amqp = require('amqplib');

let channel = null;

async function connect() {
  try {
    const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
    channel = await connection.createChannel();
    await channel.assertQueue('order.created', { durable: true });
    await channel.assertQueue('product.low_stock', { durable: true });
    console.log('Product Service: RabbitMQ connected');
    connection.on('close', () => {
      console.warn('Product Service: RabbitMQ disconnected, retrying in 5s...');
      channel = null;
      setTimeout(connect, 5000);
    });
  } catch (err) {
    console.warn(`Product Service: RabbitMQ not available (${err.message}). Retrying in 5s...`);
    setTimeout(connect, 5000);
  }
}

function publish(queue, message) {
  if (!channel) {
    console.warn('Product Service: RabbitMQ not connected, skipping publish');
    return;
  }
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
}

function consume(queue, handler) {
  if (!channel) {
    console.warn('Product Service: RabbitMQ not connected, skipping consume setup');
    return;
  }
  channel.consume(queue, async (msg) => {
    if (!msg) return;
    try {
      await handler(JSON.parse(msg.content.toString()));
      channel.ack(msg);
    } catch (err) {
      console.error('Product Service: message error:', err.message);
      channel.nack(msg, false, false);
    }
  });
}

module.exports = { connect, publish, consume };
