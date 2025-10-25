import React, { useState, useEffect } from 'react';
// FIX: Corrected the import path for the icons module.
import { PencilIcon, CheckIcon, XIcon } from './icons';

interface EditableFieldProps {
    label: string;
    value: string;
    onSave: (newValue: string) => void;
    type?: 'text' | 'date' | 'select';
    options?: string[];
}

const EditableField: React.FC<EditableFieldProps> = ({ label, value, onSave, type = 'text', options = [] }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [currentValue, setCurrentValue] = useState(value);

    useEffect(() => {
        setCurrentValue(value);
    }, [value]);

    const handleSave = () => {
        onSave(currentValue);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setCurrentValue(value);
        setIsEditing(false);
    };

    const inputStyles = "w-full bg-brand-card/20 border border-brand-text-secondary/30 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent-dark focus:border-brand-accent-dark text-brand-text-primary";

    const renderInput = () => {
        if (type === 'select') {
            return (
                 <select
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    className={inputStyles}
                    autoFocus
                >
                    {options.map(opt => <option key={opt} value={opt} className="bg-brand-dark text-brand-text-primary">{opt}</option>)}
                </select>
            );
        }
        return (
            <input
                type={type}
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                autoFocus
                onBlur={handleCancel}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                className={`${inputStyles} ${type === 'date' ? 'date-input-fix' : ''}`}
            />
        )
    }

    return (
        <div>
            <label className="text-sm font-medium text-brand-text-secondary/80">{label}</label>
            <div className="mt-1 flex items-center gap-2">
                {isEditing ? (
                    <>
                        {renderInput()}
                        <div className="relative group">
                            <button onClick={handleSave} className="p-2 text-green-400 rounded-full hover:bg-green-500/10"><CheckIcon className="w-5 h-5"/></button>
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">Save</span>
                        </div>
                        <div className="relative group">
                            <button onClick={handleCancel} className="p-2 text-red-400 rounded-full hover:bg-red-500/10"><XIcon className="w-5 h-5"/></button>
                             <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">Cancel</span>
                        </div>
                    </>
                ) : (
                    <>
                        <p className="font-semibold flex-grow py-1">{value}</p>
                        <div className="relative group">
                            <button onClick={() => setIsEditing(true)} className="p-2 text-brand-text-secondary rounded-full hover:bg-white/10 opacity-50 hover:opacity-100 transition-opacity"><PencilIcon className="w-4 h-4"/></button>
                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">Edit</span>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default EditableField;
