import Anthropic from '@anthropic-ai/sdk';

if(!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY is not set');
    process.exit(1);
};

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

client.messages.create({
  model: 'claude-haiku-5-5',
  max_tokens: 1024,
  messages: [
    {
      role: 'user',
      content: [ { type: 'text', text: 'Say hello in five words' } ]
    }
  ],
}).then(response => {
    const textBlocks = response.content.filter(block => block.type === 'text');
    const texts = textBlocks.map(block => block.text);
    const reply = texts.join('');
    console.log('Reply:', reply);
    console.log('Stop Reason:', response.stop_reason);
    console.log('Usage:', response.usage);
//   console.log('Response:', response);
}).catch(error => {
  console.error(`Error ${error.status}: ${error.message}`);
  process.exit(1);
});