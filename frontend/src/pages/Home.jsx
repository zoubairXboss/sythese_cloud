import { useState, useEffect, useCallback } from 'react';
import {
  Container, Grid, Typography, TextField, Select, MenuItem, FormControl,
  InputLabel, Box, Pagination, Slider, Button, Skeleton, Paper, InputAdornment, Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import TuneIcon from '@mui/icons-material/Tune';
import client from '../api/client';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['all', 'electronics', 'clothing', 'books', 'home', 'sports', 'beauty', 'other'];
const MAX_PRICE = 2000;

export default function Home() {
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [category, setCategory]     = useState('all');
  const [priceRange, setPriceRange] = useState([0, MAX_PRICE]);
  const [page, setPage]             = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [sort, setSort]             = useState('-createdAt');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, sort };
      if (search) params.search = search;
      if (category !== 'all') params.category = category;
      if (priceRange[0] > 0) params.minPrice = priceRange[0];
      if (priceRange[1] < MAX_PRICE) params.maxPrice = priceRange[1];
      const { data } = await client.get('/products', { params });
      setProducts(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, priceRange, page, sort]);

  useEffect(() => {
    const t = setTimeout(fetchProducts, 400);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  useEffect(() => { setPage(1); }, [search, category, sort]);

  const resetFilters = () => {
    setCategory('all');
    setPriceRange([0, MAX_PRICE]);
    setSearch('');
    setSort('-createdAt');
  };

  return (
    <Box>
      {/* Hero */}
      <Box sx={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        color: 'white', py: { xs: 6, md: 10 }, textAlign: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        <Box sx={{ position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: '50%', bgcolor: '#e94560', opacity: 0.08 }} />
        <Box sx={{ position: 'absolute', bottom: -40, left: -40, width: 180, height: 180, borderRadius: '50%', bgcolor: '#e94560', opacity: 0.08 }} />

        <Typography variant="h3" fontWeight="800" gutterBottom sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
          Welcome to <Box component="span" sx={{ color: '#e94560' }}>ShopCloud</Box>
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.75, mb: 4, fontWeight: 400 }}>
          Discover thousands of products at unbeatable prices
        </Typography>

        <TextField
          placeholder="Search for products, brands, categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            bgcolor: 'white', borderRadius: 3,
            width: { xs: '90%', md: '50%' },
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            '& .MuiOutlinedInput-root': { borderRadius: 3, '& fieldset': { border: 'none' } },
          }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>,
          }}
        />

        <Box sx={{ mt: 3, display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
          {CATEGORIES.slice(1).map(cat => (
            <Chip
              key={cat}
              label={cat}
              onClick={() => setCategory(cat === category ? 'all' : cat)}
              variant={category === cat ? 'filled' : 'outlined'}
              sx={{
                textTransform: 'capitalize', color: 'white',
                borderColor: 'rgba(255,255,255,0.4)',
                bgcolor: category === cat ? '#e94560' : 'transparent',
                '&:hover': { bgcolor: '#e94560', color: 'white' },
                cursor: 'pointer',
              }}
            />
          ))}
        </Box>
      </Box>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Grid container spacing={3}>

          {/* Sidebar */}
          <Grid item xs={12} md={3}>
            <Paper sx={{ p: 3, borderRadius: 3, position: { md: 'sticky' }, top: 80 }} elevation={2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <TuneIcon color="primary" />
                <Typography variant="h6" fontWeight="700">Filters</Typography>
              </Box>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Category</InputLabel>
                <Select
                  value={category}
                  label="Category"
                  onChange={(e) => setCategory(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  {CATEGORIES.map(c => (
                    <MenuItem key={c} value={c} sx={{ textTransform: 'capitalize' }}>{c}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sort}
                  label="Sort By"
                  onChange={(e) => setSort(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="-createdAt">Newest First</MenuItem>
                  <MenuItem value="price">Price: Low to High</MenuItem>
                  <MenuItem value="-price">Price: High to Low</MenuItem>
                  <MenuItem value="name">Name A–Z</MenuItem>
                </Select>
              </FormControl>

              <Typography gutterBottom fontWeight="600" color="text.secondary" fontSize={13} textTransform="uppercase">
                Price Range
              </Typography>
              <Slider
                value={priceRange}
                onChange={(_, v) => setPriceRange(v)}
                valueLabelDisplay="auto"
                min={0} max={MAX_PRICE} step={10}
                valueLabelFormat={(v) => `$${v}`}
                sx={{ mb: 0.5, color: '#0f3460' }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="600">${priceRange[0]}</Typography>
                <Typography variant="body2" fontWeight="600">${priceRange[1]}</Typography>
              </Box>

              <Button fullWidth variant="outlined" onClick={resetFilters} sx={{ mt: 3, borderRadius: 2 }}>
                Reset Filters
              </Button>
            </Paper>
          </Grid>

          {/* Products */}
          <Grid item xs={12} md={9}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography color="text.secondary" fontWeight="500">
                {loading ? 'Loading...' : `${pagination.total} product${pagination.total !== 1 ? 's' : ''} found`}
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {loading
                ? Array.from({ length: 9 }).map((_, i) => (
                    <Grid item xs={12} sm={6} lg={4} key={i}>
                      <Skeleton variant="rectangular" height={340} sx={{ borderRadius: 3 }} />
                    </Grid>
                  ))
                : products.length === 0
                ? (
                    <Grid item xs={12}>
                      <Box sx={{ textAlign: 'center', py: 10 }}>
                        <FilterListIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                        <Typography variant="h5" fontWeight="600" gutterBottom>No products found</Typography>
                        <Typography color="text.secondary" sx={{ mb: 3 }}>
                          Try adjusting your filters or search terms
                        </Typography>
                        <Button variant="contained" onClick={resetFilters} sx={{ borderRadius: 2 }}>
                          Clear Filters
                        </Button>
                      </Box>
                    </Grid>
                  )
                : products.map(product => (
                    <Grid item xs={12} sm={6} lg={4} key={product._id}>
                      <ProductCard product={product} />
                    </Grid>
                  ))
              }
            </Grid>

            {!loading && pagination.pages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
                <Pagination
                  count={pagination.pages}
                  page={page}
                  onChange={(_, v) => setPage(v)}
                  color="primary"
                  size="large"
                  shape="rounded"
                />
              </Box>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
