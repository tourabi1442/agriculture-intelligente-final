export default function ApplicationLogo(props) {
    return (
        <svg
            {...props}
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M50 5 C50 5 25 20 20 40 C15 60 30 80 50 95 C70 80 85 60 80 40 C75 20 50 5 50 5Z" fill="currentColor" opacity="0.9"/>
            <path d="M50 15 C45 25 35 35 30 45 C28 50 30 55 35 58 C32 48 38 38 45 30 C48 26 50 22 50 15Z" fill="white" opacity="0.3"/>
            <path d="M50 30 L50 75" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.6"/>
            <line x1="35" y1="70" x2="65" y2="70" stroke="currentColor" strokeWidth="1.5" opacity="0.4"/>
            <line x1="30" y1="60" x2="70" y2="60" stroke="currentColor" strokeWidth="1.5" opacity="0.3"/>
            <line x1="32" y1="50" x2="68" y2="50" stroke="currentColor" strokeWidth="1.5" opacity="0.2"/>
        </svg>
    );
}
