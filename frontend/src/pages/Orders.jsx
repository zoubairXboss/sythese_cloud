import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Typography, Paper, Box, Chip, Accordion, AccordionSummary,
  AccordionDetails, Grid, Skeleton, Divider, Pagination,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import LocalPhoneIcon from '@mui/icons-material/LocalPhone';
import client from '../api/client';
import { fmt, num } from '../utils/fmt';

const STATUS_COLORS = {
  pending: 'warning',
  confirmed: 'info',
  processing: 'primary',
  shipped: 'secondary',
  delivered: 'success',
  cancelled: 'error',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const PER_PAGE = 5;

  useEffect(() => {
    client.get('/orders')
      .then(({ data }) => setOrders(data.data))
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} variant="rectangular" height={80} sx={{ mb: 2, borderRadius: 2 }} />
      ))}
    </Container>
  );

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <ReceiptLongIcon color="primary" sx={{ fontSize: 36 }} />
        <Box>
          <Typography variant="h4" fontWeight="800">My Orders</Typography>
          <Typography color="text.secondary">{orders.length} order{orders.length !== 1 ? 's' : ''} total</Typography>
        </Box>
      </Box>

      {orders.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }} elevation={2}>
          <ReceiptLongIcon sx={{ fontSize: 72, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" fontWeight="700" gutterBottom>No orders yet</Typography>
          <Typography color="text.secondary">Your order history will appear here</Typography>
        </Paper>
      ) : (
        orders.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(order => (
          <Accordion
            key={order._id}
            sx={{ mb: 2, borderRadius: '12px !important', '&:before': { display: 'none' } }}
            elevation={2}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', flexWrap: 'wrap', pr: 1 }}>
                <Box sx={{ flex: 1, minWidth: 120 }}>
                  <Typography fontWeight="700" fontSize={15}>
                    #{order._id.slice(-8).toUpperCase()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}
                  </Typography>
                </Box>
                <Chip
                  label={order.status}
                  color={STATUS_COLORS[order.status] || 'default'}
                  size="small"
                  sx={{ textTransform: 'capitalize', fontWeight: 700 }}
                />
                <Typography fontWeight="800" color="primary.main">
                  ${fmt(order.total)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                </Typography>
              </Box>
            </AccordionSummary>

            <AccordionDetails sx={{ pt: 0 }}>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={3}>
                <Grid item xs={12} md={7}>
                  <Typography variant="subtitle2" fontWeight="700" gutterBottom color="text.secondary" textTransform="uppercase" fontSize={11}>
                    Order Items
                  </Typography>
                  {order.items.map((item, i) => (
                    <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: i < order.items.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                      <Typography variant="body2">{item.name} × {num(item.quantity)}</Typography>
                      <Typography variant="body2" fontWeight="600">
                        ${fmt(num(item.price) * num(item.quantity))}
                      </Typography>
                    </Box>
                  ))}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5 }}>
                    <Typography fontWeight="700">Total</Typography>
                    <Typography fontWeight="700" color="primary">${fmt(order.total)}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={5}>
                  <Typography variant="subtitle2" fontWeight="700" gutterBottom color="text.secondary" textTransform="uppercase" fontSize={11}>
                    Shipping Address
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="body2">{order.shippingAddress?.street}</Typography>
                    <Typography variant="body2">
                      {order.shippingAddress?.city}
                      {order.shippingAddress?.zipCode ? `, ${order.shippingAddress.zipCode}` : ''}
                    </Typography>
                    <Typography variant="body2">{order.shippingAddress?.country}</Typography>
                    {order.shippingAddress?.phone && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                        <LocalPhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2" fontWeight="600">
                          {order.shippingAddress.phone}
                        </Typography>
                      </Box>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))
      )}

      {Math.ceil(orders.length / PER_PAGE) > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={Math.ceil(orders.length / PER_PAGE)}
            page={page}
            onChange={(_, v) => { setPage(v); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            color="primary" shape="rounded"
          />
        </Box>
      )}
    </Container>
  );
}
