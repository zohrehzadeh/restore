import { Button, ButtonGroup } from "@mui/material"

import type { RootState } from "../../app/store/store"
import { useAppSelector, useAppDispatch } from "../../app/store/store"
import { increment, decrement } from "./counterReducer"

const ContactPage = () => {
  const data = useAppSelector((state: RootState) => state.counter.data)
  const dispatch = useAppDispatch()

  return (
    <div>
      <div>Contact</div>
      Counter: {data}
      <br />
      <ButtonGroup>
        <Button onClick={() => dispatch(increment(1))} color="secondary">
          INCREMENT
        </Button>
        <Button onClick={() => dispatch(decrement(1))} color="error">
          DECREMENT
        </Button>
      </ButtonGroup>
    </div>
  )
}

export default ContactPage