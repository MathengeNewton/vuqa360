import React from 'react';
import { Card, Input, Checkbox, Button, Typography, Spinner, Alert } from "@material-tailwind/react";

export function SecuritySettings({ formData, onFormChange, onSubmit, onForgotPasswordRequest, loading, alert }) {
  return (
    <div className="w-full md:w-1/2">
      <Card color="transparent" shadow={false} className="w-full px-auto">
        <Typography variant="h4" color="blue-gray">
          Reset Password
        </Typography>
        <Typography color="gray" className="mt-1 font-normal">
          Please enter your old password and new password to reset.
        </Typography>
        {alert.status && (
          <Alert color={alert.type} className="mb-4">
            {alert.message}
          </Alert>
        )}
        <form className="mt-8 mb-2 w-80 max-w-screen-lg sm:w-96" onSubmit={onSubmit}>
          <div className="mb-1 flex flex-col gap-6">
            <Typography variant="h6" color="blue-gray" className="-mb-3">
              Old Password
            </Typography>
            <Input
              type="password"
              size="lg"
              placeholder="********"
              name="oldPassword"
              value={formData.oldPassword}
              onChange={onFormChange}
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
              labelProps={{
                className: "before:content-none after:content-none",
              }}
            />
            <Typography variant="h6" color="blue-gray" className="-mb-3">
              New Password
            </Typography>
            <Input
              type="password"
              size="lg"
              placeholder="********"
              name="newPassword"
              value={formData.newPassword}
              onChange={onFormChange}
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
              labelProps={{
                className: "before:content-none after:content-none",
              }}
            />
            <Typography variant="h6" color="blue-gray" className="-mb-3">
              Confirm New Password
            </Typography>
            <Input
              type="password"
              size="lg"
              placeholder="********"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={onFormChange}
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
              labelProps={{
                className: "before:content-none after:content-none",
              }}
            />
          </div>
         
          {loading ? (
            <Button className="mt-6" fullWidth disabled>
              <Spinner />
            </Button>
          ) : (
            <Button className="mt-6" fullWidth type="submit">
              Reset Password
            </Button>
          )}
          <Typography color="gray" className="mt-4 text-center font-normal">
            Forgot your password?{" "}
            <a href="#" className="font-medium text-gray-900" onClick={onForgotPasswordRequest}>
              Click here to recover
            </a>
          </Typography>
        </form>
      </Card>
    </div>    
  );
}

export default SecuritySettings;
