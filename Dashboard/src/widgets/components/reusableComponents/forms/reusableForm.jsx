import React, { useState } from 'react';

const RouteForm = ({ start, end, distance, submitRoute }) => {
  const [formError, setFormError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!start || !end || !distance) {
      setFormError('All fields are required');
      return;
    }
    setFormError(null);
    submitRoute();
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Start Location:</label>
        <input type="text" value={start} readOnly />
      </div>
      <div>
        <label>End Location:</label>
        <input type="text" value={end} readOnly />
      </div>
      <div>
        <label>Distance:</label>
        <input type="text" value={distance} readOnly />
      </div>
      {formError && <p style={{ color: 'red' }}>{formError}</p>}
      <button type="submit">Submit Route</button>
    </form>
  );
};

export default RouteForm;
