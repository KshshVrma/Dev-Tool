import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import axios from 'axios';

function App() {
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [urls, setUrls] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    const urlList = urls.split('\n').filter((url) => url.trim() !== '');

    try {
      const response = await axios.post('/api/process-tickets', {
        credentials: { domain, email, token },
        urls: urlList,
      });
      setResults(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || 'An unexpected error occurred.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Jira Insight Extractor
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Jira Domain (e.g., your-company.atlassian.net)"
            fullWidth
            margin="normal"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            required
          />
          <TextField
            label="Jira Email"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Jira API Token"
            type="password"
            fullWidth
            margin="normal"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
          <TextField
            label="Jira Ticket URLs (one per line)"
            fullWidth
            margin="normal"
            multiline
            rows={6}
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
            sx={{ mt: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : 'Analyze'}
          </Button>
        </form>
        {error && (
          <Box sx={{ mt: 4 }}>
            <Typography color="error">{error}</Typography>
          </Box>
        )}
        {results && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5">Analysis Results</Typography>
            <pre>{JSON.stringify(results, null, 2)}</pre>
          </Box>
        )}
      </Box>
    </Container>
  );
}

export default App;
