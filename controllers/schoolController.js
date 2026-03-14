import pool from '../config/db.js';

/**
 * Calculates the Haversine distance between two coordinates in kilometres.
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * POST /addSchool
 * Body: { name, address, latitude, longitude }
 */
async function addSchool(req, res) {
  try {
    const { name, address, latitude, longitude } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'name is required and must be a non-empty string.' });
    }
    if (!address || typeof address !== 'string' || address.trim() === '') {
      return res.status(400).json({ error: 'address is required and must be a non-empty string.' });
    }
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    if (isNaN(lat) || lat < -90 || lat > 90) {
      return res.status(400).json({ error: 'latitude must be a valid number between -90 and 90.' });
    }
    if (isNaN(lon) || lon < -180 || lon > 180) {
      return res.status(400).json({ error: 'longitude must be a valid number between -180 and 180.' });
    }

    const [result] = await pool.execute(
      'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
      [name.trim(), address.trim(), lat, lon]
    );

    return res.status(201).json({
      message: 'School added successfully.',
      schoolId: result.insertId
    });
  } catch (err) {
    console.error('addSchool error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * GET /listSchools
 * Query: ?latitude=<number>&longitude=<number>
 */
async function listSchools(req, res) {
  try {
    const userLat = parseFloat(req.query.latitude);
    // console.log(userLat);
    const userLon = parseFloat(req.query.longitude);

    if (isNaN(userLat) || userLat < -90 || userLat > 90) {
      return res.status(400).json({ error: 'latitude query param must be a valid number between -90 and 90.' });
    }
    if (isNaN(userLon) || userLon < -180 || userLon > 180) {
      return res.status(400).json({ error: 'longitude query param must be a valid number between -180 and 180.' });
    }

    const [schools] = await pool.execute('SELECT id, name, address, latitude, longitude FROM schools');

    const sorted = schools
      .map((school) => ({
        ...school,
        distance_km: parseFloat(
          haversineDistance(userLat, userLon, school.latitude, school.longitude).toFixed(2)
        )
      }))
      .sort((a, b) => a.distance_km - b.distance_km);

    return res.status(200).json({
      userLocation: { latitude: userLat, longitude: userLon },
      total: sorted.length,
      schools: sorted
    });
  } catch (err) {
    console.error('listSchools error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export { addSchool, listSchools };
