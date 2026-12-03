
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { Providers } from './providers/Providers'
import MovingScrollBoxes from '../shared/components/MovingScrollBoxes'
import StartupSplash from './StartupSplash'

export default function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
      <StartupSplash />
      <MovingScrollBoxes />
    </Providers>
  )
}
