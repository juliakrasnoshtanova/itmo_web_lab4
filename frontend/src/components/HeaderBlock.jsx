import React from 'react';

export default function HeaderBlock({ meta }) {
    return (
        <header className="page-header">
            <div>
                <h1>{meta.studentName}</h1>
                <h3>Группа {meta.groupNumber}</h3>
                <h3>Вариант {meta.variantNumber}</h3>
            </div>
        </header>
    );
}
