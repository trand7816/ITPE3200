interface JoinProgressProps {
    step: 1 | 2 | 3
}

// Progress bar for the join flow: 1 = enter code, 2 = choose group, 3 = done.
// Translated from the _JoinProgress.cshtml partial in Subapp 1.
export default function JoinProgress({ step }: JoinProgressProps) {
    // Divides the progress bar into three equal parts
    const percent = step === 1 ? 33 : step === 2 ? 66 : 100
    const labels = ['Enter code', 'Choose group', 'Done']

    return (
        <div className="mt-3">
            <div className="d-flex justify-content-between small mb-1">
                {labels.map((label, index) => (
                    // The current step gets the class "join-step-active"
                    <span key={label} className={index + 1 === step ? 'join-step-active' : ''}>
                        {index + 1} · {label}
                    </span>
                ))}
            </div>
            <div className="progress" role="progressbar" aria-label="Join progress"
                aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                <div className="progress-bar" style={{ width: `${percent}%` }}></div>
            </div>
        </div>
    )
}