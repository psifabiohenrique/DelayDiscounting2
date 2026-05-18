import { ParticipantData } from "../types";

export const exportToCSV = (data: ParticipantData) => {
  if (data.responses.length === 0) return;

  // Find max delays across all conditions to align columns
  const allDelays = Array.from(new Set(data.responses.flatMap(r => r.delays))).sort((a, b) => a - b);
  
  const hasPhotos = data.responses.some(r => r.photoId !== undefined);
  
  const headers = [
    'participant_id',
    'age',
    'condition_id',
    'condition_label',
    ...(hasPhotos ? ['photo_id', 'photo_name', 'ranking_position'] : []),
    ...allDelays.map(delay => `response_${delay}`)
  ];

  const rows = data.responses.map(response => {
    // Map responses to their corresponding delay column
    const responseMap = new Map(response.delays.map((d, i) => [d, response.responses[i]]));
    
    return [
      data.id,
      data.age,
      response.conditionId,
      response.conditionLabel,
      ...(hasPhotos ? [response.photoId ?? '', response.photoName ?? '', response.rankingPosition ?? ''] : []),
      ...allDelays.map(delay => responseMap.get(delay) ?? '')
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(field => `"${field}"`).join(','))
  ].join('\n');

  // Create download link
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `resultado_${data.id}_${timestamp}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
