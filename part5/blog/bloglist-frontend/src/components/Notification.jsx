const Notification = ({ notification }) => {
  if (notification === null) {
    return null
  }

  const { message, isError } = notification

  return (
    <div className={isError ? 'error' : 'message'}>
      {message}
    </div>
  )
}

export default Notification
