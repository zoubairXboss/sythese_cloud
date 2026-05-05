import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Paper, Typography, TextField, Button, Box, Avatar,
  CircularProgress, Chip, Divider,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const SUGGESTIONS = [
  'What products do you recommend?',
  'How does shipping work?',
  'What is your return policy?',
  'Do you have any ongoing promotions?',
];

export default function Chat() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your ShopCloud AI assistant powered by Llama 3.1. I'm here to help with products, orders, shipping, and more. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text = input.trim()) => {
    if (!text || loading) return;
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    inputRef.current?.focus();

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const { data } = await client.post('/ai/chat', {
        message: text,
        history,
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "I'm sorry, I'm having trouble responding right now. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', p: 1.5, borderRadius: '50%', bgcolor: 'primary.main' }}>
          <SmartToyIcon sx={{ color: 'white', fontSize: 28 }} />
        </Box>
        <Box>
          <Typography variant="h4" fontWeight="800">AI Chat Support</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
            <Typography variant="body2" color="text.secondary">
              Powered by Llama 3.1 · Online
            </Typography>
          </Box>
        </Box>
      </Box>

      <Paper
        elevation={3}
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '65vh',
          minHeight: 400,
        }}
      >
        {/* Header */}
        <Box sx={{ px: 2.5, py: 1.5, bgcolor: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeIcon sx={{ color: 'white', fontSize: 18 }} />
          <Typography color="white" fontWeight="600" fontSize={14}>ShopCloud AI Assistant</Typography>
        </Box>

        {/* Messages */}
        <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2, bgcolor: '#fafafa' }}>
          {messages.map((msg, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                gap: 1.5,
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-end',
              }}
            >
              <Avatar
                sx={{
                  bgcolor: msg.role === 'user' ? '#e94560' : 'primary.main',
                  width: 34,
                  height: 34,
                  flexShrink: 0,
                }}
              >
                {msg.role === 'user'
                  ? <PersonIcon fontSize="small" />
                  : <SmartToyIcon fontSize="small" />}
              </Avatar>
              <Paper
                elevation={0}
                sx={{
                  p: 1.75,
                  maxWidth: '78%',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  bgcolor: msg.role === 'user' ? '#e94560' : 'white',
                  color: msg.role === 'user' ? 'white' : 'text.primary',
                  border: msg.role === 'assistant' ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {msg.content}
                </Typography>
              </Paper>
            </Box>
          ))}

          {loading && (
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end' }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 34, height: 34 }}>
                <SmartToyIcon fontSize="small" />
              </Avatar>
              <Paper elevation={0} sx={{ p: 2, borderRadius: '18px 18px 18px 4px', border: '1px solid', borderColor: 'divider', bgcolor: 'white' }}>
                <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                  {[0, 1, 2].map(i => (
                    <Box
                      key={i}
                      sx={{
                        width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main',
                        animation: 'bounce 1.4s infinite',
                        animationDelay: `${i * 0.2}s`,
                        '@keyframes bounce': {
                          '0%, 60%, 100%': { transform: 'translateY(0)' },
                          '30%': { transform: 'translateY(-6px)' },
                        },
                      }}
                    />
                  ))}
                </Box>
              </Paper>
            </Box>
          )}
          <div ref={bottomRef} />
        </Box>

        {/* Suggestions */}
        {messages.length === 1 && !loading && (
          <Box sx={{ px: 2.5, pb: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap', bgcolor: '#fafafa' }}>
            {SUGGESTIONS.map(s => (
              <Chip
                key={s}
                label={s}
                onClick={() => send(s)}
                variant="outlined"
                size="small"
                sx={{
                  cursor: 'pointer',
                  fontSize: 12,
                  '&:hover': { bgcolor: 'primary.main', color: 'white', borderColor: 'primary.main' },
                  transition: 'all 0.2s',
                }}
              />
            ))}
          </Box>
        )}

        <Divider />

        {/* Input */}
        <Box sx={{ p: 2, display: 'flex', gap: 1.5, bgcolor: 'white' }}>
          <TextField
            inputRef={inputRef}
            fullWidth
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            size="small"
            multiline
            maxRows={4}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
          <Button
            variant="contained"
            onClick={() => send()}
            disabled={loading || !input.trim()}
            sx={{ borderRadius: 3, minWidth: 52, px: 2, flexShrink: 0 }}
          >
            <SendIcon fontSize="small" />
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
