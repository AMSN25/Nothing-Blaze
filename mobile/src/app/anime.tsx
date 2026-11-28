import { Screen, PageTitle } from '@/components/ui'
import { Catalogue } from '@/components/Catalogue'

export default function AnimeScreen() {
  return (
    <Screen>
      <PageTitle title="Anime" subtitle="Animated stories from Japan and beyond." />
      <Catalogue kind="tv" title="Anime" fixedGenre={16} />
    </Screen>
  )
}
