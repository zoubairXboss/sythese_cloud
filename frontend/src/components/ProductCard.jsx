import { Card, CardMedia, CardContent, CardActions, Typography, Button, Chip, Box } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { fmt, num } from '../utils/fmt';

const CATEGORY_COLORS = {
  electronics: 'primary',
  clothing: 'secondary',
  books: 'success',
  home: 'warning',
  sports: 'info',
  beauty: 'error',
  other: 'default',
};

const PLACEHOLDER = 'https://placehold.co/300x200?text=No+Image';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const price = num(product.price);
  const stock = num(product.stock);

  return (
    <Card sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 3,
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      '&:hover': { transform: 'translateY(-6px)', boxShadow: 8 },
    }}>
      <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
        <CardMedia
          component="img"
          height="200"
          image={product.image || PLACEHOLDER}
          alt={product.name}
          sx={{ objectFit: 'cover' }}
          onError={(e) => { e.target.src = PLACEHOLDER; }}
        />
      </Link>

      <CardContent sx={{ flexGrow: 1, pb: 0 }}>
        <Chip
          label={product.category}
          size="small"
          color={CATEGORY_COLORS[product.category] || 'default'}
          sx={{ mb: 1, textTransform: 'capitalize', fontWeight: 600 }}
        />
        <Typography
          variant="h6"
          fontWeight="700"
          gutterBottom
          noWrap
          component={Link}
          to={`/products/${product._id}`}
          sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { color: 'primary.main' }, display: 'block' }}
        >
          {product.name}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {product.description}
        </Typography>
        <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" color="primary" fontWeight="700">
            ${fmt(price)}
          </Typography>
          <Typography variant="caption" fontWeight="600" color={stock > 0 ? 'success.main' : 'error.main'}>
            {stock > 0 ? `${stock} in stock` : 'Out of stock'}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 1 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<AddShoppingCartIcon />}
          onClick={() => addItem(product)}
          disabled={stock === 0}
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          {stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardActions>
    </Card>
  );
}
