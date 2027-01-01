import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mushraf Parwej Portfolio',
    short_name: 'Mushraf',
    description: 'Full-stack engineer building production-grade tools.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f1ebe1',
    theme_color: '#f1ebe1',
    icons: [
      {
        src: '/avatar.jpg',
        sizes: '192x192',
        type: 'image/jpeg',
      },
      {
        src: '/avatar.jpg',
        sizes: '512x512',
        type: 'image/jpeg',
      },
    ],
  }
}
