import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, IconButton, Badge, Button, Avatar,
  Menu, MenuItem, Box, Drawer, List, ListItem, ListItemText,
  useMediaQuery, useTheme, Divider,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import MenuIcon from '@mui/icons-material/Menu';
import StorefrontIcon from '@mui/icons-material/Storefront';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
    navigate('/');
  };

  const navLinks = [
    { label: 'Products', to: '/' },
    { label: 'AI Chat', to: '/chat', icon: <SmartToyIcon fontSize="small" /> },
    ...(user?.role === 'admin' ? [{ label: 'Admin', to: '/admin', icon: <AdminPanelSettingsIcon fontSize="small" /> }] : []),
  ];

  return (
    <AppBar position="sticky" elevation={0} sx={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
    }}>
      <Toolbar sx={{ gap: 1 }}>
        {isMobile && (
          <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)}>
            <MenuIcon />
          </IconButton>
        )}

        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: 'white', flexGrow: isMobile ? 1 : 0 }}>
          <StorefrontIcon sx={{ color: '#e94560', fontSize: 28 }} />
          <Typography variant="h6" fontWeight="800" sx={{
            background: 'linear-gradient(to right, #ffffff, #e94560)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            ShopCloud
          </Typography>
        </Link>

        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 0.5, ml: 4, flexGrow: 1 }}>
            {navLinks.map(link => (
              <Button
                key={link.to}
                color="inherit"
                component={Link}
                to={link.to}
                startIcon={link.icon}
                sx={{
                  borderRadius: 2,
                  px: 2,
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                  transition: 'all 0.2s',
                }}
              >
                {link.label}
              </Button>
            ))}
          </Box>
        )}

        <IconButton color="inherit" component={Link} to="/cart" sx={{ mr: 0.5 }}>
          <Badge badgeContent={count} color="error">
            <ShoppingCartIcon />
          </Badge>
        </IconButton>

        {user ? (
          <>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
              <Avatar sx={{ width: 36, height: 36, bgcolor: '#e94560', fontSize: 15, fontWeight: 700 }}>
                {user.name[0].toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { mt: 1, minWidth: 180, borderRadius: 2 } }}
            >
              <MenuItem disabled sx={{ fontWeight: 700, opacity: '1 !important', fontSize: 13 }}>
                {user.name}
                <Typography variant="caption" display="block" color="text.secondary">{user.email}</Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { navigate('/orders'); setAnchorEl(null); }}>My Orders</MenuItem>
              {user.role === 'admin' && (
                <MenuItem onClick={() => { navigate('/admin'); setAnchorEl(null); }}>Admin Panel</MenuItem>
              )}
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main', fontWeight: 600 }}>Logout</MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button color="inherit" component={Link} to="/login" sx={{ borderRadius: 2 }}>
              Login
            </Button>
            <Button
              variant="contained"
              component={Link}
              to="/register"
              sx={{ bgcolor: '#e94560', '&:hover': { bgcolor: '#c73652' }, borderRadius: 2 }}
            >
              Sign Up
            </Button>
          </Box>
        )}
      </Toolbar>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260, pt: 2 }}>
          <Box sx={{ px: 2, pb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <StorefrontIcon sx={{ color: '#e94560' }} />
            <Typography fontWeight="800" fontSize={18}>ShopCloud</Typography>
          </Box>
          <Divider />
          <List>
            {navLinks.map(link => (
              <ListItem
                key={link.to}
                component={Link}
                to={link.to}
                onClick={() => setDrawerOpen(false)}
                sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <ListItemText primary={link.label} />
              </ListItem>
            ))}
            <Divider />
            {user ? (
              <>
                <ListItem
                  component={Link} to="/orders" onClick={() => setDrawerOpen(false)}
                  sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <ListItemText primary="My Orders" />
                </ListItem>
                <ListItem
                  onClick={() => { handleLogout(); setDrawerOpen(false); }}
                  sx={{ cursor: 'pointer', color: 'error.main', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <ListItemText primary="Logout" />
                </ListItem>
              </>
            ) : (
              <>
                <ListItem
                  component={Link} to="/login" onClick={() => setDrawerOpen(false)}
                  sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <ListItemText primary="Login" />
                </ListItem>
                <ListItem
                  component={Link} to="/register" onClick={() => setDrawerOpen(false)}
                  sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <ListItemText primary="Sign Up" />
                </ListItem>
              </>
            )}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
}
