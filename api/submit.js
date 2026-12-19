module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { space, items, status, name, phone } = req.body || {};
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableName = process.env.AIRTABLE_TABLE_NAME || '고객 신청서';

  if (!token || !baseId) {
    return res.status(500).json({ error: 'Vercel 환경변수가 설정되지 않았습니다.' });
  }

  try {
    const response = await fetch(
      `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          records: [
            {
              fields: {
                '이름': name || '',
                '연락처(폰번호)': phone || '',
                '설치공간 홈&샵': space || '',
                '필요항목': Array.isArray(items) ? items.join(', ') : (items || ''),
                '현재상황': status || '',
                '진행상태': '신규접수',
              },
            },
          ],
          typecast: true,
        }),
      }
    );

    const result = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: result });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
