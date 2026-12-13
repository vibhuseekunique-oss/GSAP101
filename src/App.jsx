import { gsap } from 'gsap';
import { ScrollTrigger, SplitText } from 'gsap/all';

gsap.registerPlugin(ScrollTrigger, SplitText);

const App = () => {
  return (
    <div className="flex-center text-[#DD2200] text-4xl font-bold">
      <h1>Hello GSAP!</h1>
    </div>
  )
}

export default App