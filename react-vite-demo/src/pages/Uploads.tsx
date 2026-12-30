import SignIn from "../components/SignIn";
import UploadsTable from "../components/UploadsTable";

export default function Jobs() {
  return (
    <>
    <h1 className="text-4xl font-bold">Uploads</h1>
    <p className="mt-4">
    This is the uploads page.
    </p>
    <p className="mt-4">
    You can upload your files here.
    </p>
    <br />
    <SignIn>
      <UploadsTable />
    </SignIn>
    </>
  )
}