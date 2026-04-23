export default function routeComplaint(roadType: string): string {
  const normalized = roadType.trim().toUpperCase();

  switch (normalized) {
    case 'NH':
      return 'NHAI Regional Office';
    case 'SH':
      return 'State PWD Executive Engineer';
    case 'MDR':
      return 'District Collector Office';
    case 'VILLAGE':
      return 'Gram Panchayat';
    default:
      return 'District Collector Office';
  }
}