import { Screen, PageTitle } from '@/components/ui'
import { Catalogue } from '@/components/Catalogue'

export default function FilmsScreen() {
  return (
    <Screen>
      <PageTitle title="Films" subtitle="Everything worth watching, one poster at a time." />
      <Catalogue kind="movie" title="Films" />
    </Screen>
  )
}
