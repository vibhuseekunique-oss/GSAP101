import { gsap } from 'gsap';
import { ScrollTrigger, SplitText } from 'gsap/all';

gsap.registerPlugin(ScrollTrigger, SplitText);

const App = () => {
  return (
    <div className="flex min-h-screen items-center justify-center text-[#DD2200] text-3xl">
      <h1>Hello GSAP!</h1>
    </div>
  )
}

export default App