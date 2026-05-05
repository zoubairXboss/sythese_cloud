import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Grid, Paper, Box, Button, IconButton,
  Divider, Dialog, DialogTitle, DialogContent, DialogActions,
  Chip, TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import toast from 'react-hot-toast';
import { fmt, num } from '../utils/fmt';

const PLACEHOLDER = 'https://placehold.co/80x80?text=No+Image';

export default function Cart() {
  const { items, removeItem, updateQty, clearCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [address, setAddress] = useState({ street: '', city: '', country: '', zipCode: '', phone: '' });
  const [placing, setPlacing] = useState(false);

  const handleCheckout = () => {
    if (!user) { navigate('/login'); return; }
    setCheckoutOpen(true);
  };

  const placeOrder = async () => {
    if (!address.street || !address.city || !address.country || !address.phone) {
      toast.error('Please fill in all required fields including phone number');
      return;
    }
    setPlacing(true);
    try {
      await client.post('/orders', {
        items: items.map(i => ({
          product: i._id || i.id,
          name: i.name,
          price: num(i.price),
          quantity: num(i.qty),
          image: i.image || '',
        })),
        shippingAddress: address,
      });
      clearCart();
      setCheckoutOpen(false);
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  const setAddr = (field) => (e) => setAddress({ ...address, [field]: e.target.value });

  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 10, textAlign: 'center' }}>
        <ShoppingBagIcon sx={{ fontSize: 96, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h5" fontWeight="700" gutterBottom>Your cart is empty</Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Looks like you haven't added anything yet!
        </Typography>
        <Button variant="contained" component={Link} to="/" size="large" sx={{ borderRadius: 2, px: 4 }}>
          Start Shopping
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="800" gutterBottom>
        Shopping Cart
        <Chip label={`${items.length} item${items.length > 1 ? 's' : ''}`} sx={{ ml: 2, fontWeight: 600 }} size="small" />
      </Typography>

      <Grid container spacing={3}>
        {/* Items list */}
        <Grid item xs={12} md={8}>
          {items.map(item => {
            const price = num(item.price);
            const qty = num(item.qty);
            return (
              <Paper key={item._id} sx={{ p: 2.5, mb: 2, borderRadius: 3 }} elevation={2}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Box
                    component="img"
                    src={item.image || PLACEHOLDER}
                    alt={item.name}
                    sx={{ width: 88, height: 88, objectFit: 'cover', borderRadius: 2, flexShrink: 0 }}
                    onError={(e) => { e.target.src = PLACEHOLDER; }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography fontWeight="700" noWrap>{item.name}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                      {item.category}
                    </Typography>
                    <Typography color="primary" fontWeight="700">${fmt(price)}</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 0.5 }}>
                    <IconButton size="small" onClick={() => updateQty(item._id, qty - 1)}>
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <Typography sx={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}>{qty}</Typography>
                    <IconButton size="small" onClick={() => updateQty(item._id, qty + 1)}>
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Typography fontWeight="700" sx={{ minWidth: 72, textAlign: 'right' }}>
                    ${fmt(price * qty)}
                  </Typography>

                  <IconButton color="error" onClick={() => removeItem(item._id)} sx={{ ml: 0.5 }}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Paper>
            );
          })}
        </Grid>

        {/* Order summary */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, position: 'sticky', top: 80 }} elevation={3}>
            <Typography variant="h6" fontWeight="700" gutterBottom>Order Summary</Typography>
            <Divider sx={{ mb: 2 }} />

            {items.map(item => {
              const price = num(item.price);
              const qty = num(item.qty);
              return (
                <Box key={item._id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" noWrap sx={{ maxWidth: '65%', color: 'text.secondary' }}>
                    {item.name} ×{qty}
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    ${fmt(price * qty)}
                  </Typography>
                </Box>
              );
            })}

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography>Subtotal</Typography>
              <Typography fontWeight="700">${fmt(total)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <LocalShippingIcon fontSize="small" color="success" />
                <Typography>Shipping</Typography>
              </Box>
              <Chip label="FREE" color="success" size="small" sx={{ fontWeight: 700 }} />
            </Box>

            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6" fontWeight="800">Total</Typography>
              <Typography variant="h6" fontWeight="800" color="primary">${fmt(total)}</Typography>
            </Box>

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleCheckout}
              sx={{ py: 1.5, borderRadius: 2, fontWeight: 700, mb: 1.5 }}
            >
              Proceed to Checkout
            </Button>
            <Button fullWidth component={Link} to="/" variant="outlined" sx={{ borderRadius: 2 }}>
              Continue Shopping
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Checkout Dialog */}
      <Dialog open={checkoutOpen} onClose={() => !placing && setCheckoutOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, fontSize: 20 }}>Shipping Information</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
          <TextField
            label="Street Address" fullWidth required value={address.street} onChange={setAddr('street')}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="City" fullWidth required value={address.city} onChange={setAddr('city')}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              label="ZIP Code" fullWidth value={address.zipCode} onChange={setAddr('zipCode')}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Country" fullWidth required value={address.country} onChange={setAddr('country')}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              label="Phone Number" fullWidth required value={address.phone} onChange={setAddr('phone')}
              placeholder="+212 6XX XXX XXX"
              inputProps={{ type: 'tel' }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Box>
          <Divider />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography fontWeight="700" fontSize={18}>Total to pay:</Typography>
            <Typography fontWeight="800" fontSize={22} color="primary">${fmt(total)}</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setCheckoutOpen(false)} disabled={placing} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            variant="contained" onClick={placeOrder} disabled={placing}
            sx={{ px: 4, borderRadius: 2, fontWeight: 700 }}
          >
            {placing ? 'Placing Order...' : 'Place Order'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
