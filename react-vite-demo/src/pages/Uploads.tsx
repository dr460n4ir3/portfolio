import SignIn from '../components/SignIn'
import UploadsTable from '../components/UploadsTable'

export default function Uploads() {
  return (
    <>
      <h1 className="text-4xl font-bold p-4">Uploads</h1>
      <p className="px-4">Share project files here: PDF, TXT or MD, up to 5 MB each.</p>
      <SignIn>
        <UploadsTable />
      </SignIn>
    </>
  )
}
