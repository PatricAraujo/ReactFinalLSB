import './ButtonComp.css'

export default function ButtonComp({ children, functionForClick, isActive }) {

    return (
        <button onClick={functionForClick} className={`btn btn-primary ${isActive && 'active'}`} >{children}</button>
    )

}