import AccessLinks from '../components/AccessLinks'
import SignIn from '../components/SignIn'

export default function Admin() {
  return (
    <>
      <h1 className="text-4xl font-bold p-4">Admin</h1>
      <SignIn roles={['admin']}>
        <AccessLinks />
      </SignIn>
    </>
  )
}
