import { STAGES } from '../../data/progress.js';
import { Panel } from './Panel.js';

export function ProgressPanel() {
    return (
        <Panel title="Стан робіт">
            <ul className="panel__list">
                {STAGES.map((stage) => (
                    <li key={stage.id}>
                        {stage.title}
                        {stage.done && <span className="status">виконано</span>}
                    </li>
                ))}
            </ul>
        </Panel>
    );
}
