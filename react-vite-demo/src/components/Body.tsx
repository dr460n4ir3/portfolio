import Api from "./api"
import KobeAnimal from "./kobeAnimal"
import NyxAnimal from "./nyxAnimal"

function Body() {
  return (
    <>
    <br />
    <p className="text-orange-500 font-bold text">This is a page that is being built using React 
        and Vite. It is a simple portfolio page that showcases my skills and projects. 
        The page is built using React components and styled using Tailwind CSS. 
        The page is responsive and works well on both desktop and mobile devices.</p>
    <br />
    <p className="text-blue-500 font-bold text">
        Here are some of the animals I like:
    </p>
    <br />
    <Api />
    <br />
    <KobeAnimal />
    <br />
    <NyxAnimal />
    <br />
    </>
  )
}

export default Body
