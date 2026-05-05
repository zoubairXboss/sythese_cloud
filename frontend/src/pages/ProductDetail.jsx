import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Grid, Typography, Button, Box, Chip, Skeleton, Paper,
  TextField, CircularProgress, Divider,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import VerifiedIcon from '@mui/icons-material/Verified';
import client from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { fmt, num } from '../utils/fmt';

const PLACEHOLDER = 'https://placehold.co/600x400?text=No+Image';

const CATEGORY_COLORS = {
  electronics: 'primary', clothing: 'secondary', books: 'success',
  home: 'warning', sports: 'info', beauty: 'error', other: 'default',
};

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDescription, setAiDescription] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    client.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const generateDescription = async () => {
    if (!user) { toast.error('Please login to use AI features'); return; }
    setAiLoading(true);
    try {
      const { data } = await client.post('/ai/description', {
        productName: product.name,
        category: product.category,
      });
      setAiDescription(data.description);
      toast.success('AI description generated!');
    } catch {
      toast.error('Failed to generate description');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddToCart = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Skeleton variant="rectangular" height={440} sx={{ borderRadius: 3 }} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton variant="text" height={50} sx={{ mb: 1 }} />
          <Skeleton variant="text" height={40} width="40%" sx={{ mb: 2 }} />
          <Skeleton variant="text" height={120} />
          <Skeleton variant="rectangular" height={56} sx={{ mt: 3, borderRadius: 2 }} />
        </Grid>
      </Grid>
    </Container>
  );

  if (!product) return null;

  const price = num(product.price);
  const stock = num(product.stock);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 3, borderRadius: 2 }}
      >
        Back to Products
      </Button>

      <Grid container spacing={5}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <Box
              component="img"
              src={product.image || PLACEHOLDER}
              alt={product.name}
              sx={{ width: '100%', maxHeight: 460, objectFit: 'cover', display: 'block' }}
              onError={(e) => { e.target.src = PLACEHOLDER; }}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Chip
            label={product.category}
            color={CATEGORY_COLORS[product.category] || 'default'}
            sx={{ mb: 2, textTransform: 'capitalize', fontWeight: 600 }}
          />
          <Typography variant="h4" fontWeight="800" gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="h4" color="primary" fontWeight="700" gutterBottom>
            ${fmt(price)}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              {aiDescription || product.description}
            </Typography>
            {aiDescription && (
              <Chip label="AI Enhanced" size="small" color="secondary" icon={<AutoAwesomeIcon />} sx={{ mt: 1 }} />
            )}
          </Box>

          <Button
            startIcon={aiLoading ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />}
            variant="outlined"
            size="small"
            onClick={generateDescription}
            disabled={aiLoading}
            sx={{ mb: 3, borderRadius: 2 }}
          >
            {aiLoading ? 'Generating...' : 'AI Enhance Description'}
          </Button>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <Typography fontWeight="600">Availability:</Typography>
            <Chip
              label={stock > 0 ? `${stock} in stock` : 'Out of Stock'}
              color={stock > 0 ? 'success' : 'error'}
              size="small"
              sx={{ fontWeight: 600 }}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 4 }}>
            <TextField
              type="number"
              label="Qty"
              size="small"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(stock, Number(e.target.value) || 1)))}
              inputProps={{ min: 1, max: stock }}
              sx={{ width: 90, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              disabled={stock === 0}
            />
            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<AddShoppingCartIcon />}
              disabled={stock === 0}
              onClick={handleAddToCart}
              sx={{
                py: 1.5,
                borderRadius: 2,
                fontWeight: 700,
                bgcolor: added ? 'success.main' : undefined,
                '&:hover': { bgcolor: added ? 'success.dark' : undefined },
                transition: 'background-color 0.3s',
              }}
            >
              {stock === 0 ? 'Out of Stock' : added ? 'Added!' : 'Add to Cart'}
            </Button>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <LocalShippingIcon color="success" />
              <Typography variant="body2" color="text.secondary">Free shipping on all orders</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <VerifiedIcon color="primary" />
              <Typography variant="body2" color="text.secondary">100% authentic products guaranteed</Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}
