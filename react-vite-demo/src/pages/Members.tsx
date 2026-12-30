import JobsTable from '../components/JobsTable'
import SignIn from '../components/SignIn'

export default function Members() {
  return (
    <>
      <h1 className="text-4xl font-bold p-4">Members</h1>
      <SignIn roles={['admin', 'member']}>
        <JobsTable />
      </SignIn>
    </>
  )
}
