<?php
include_once 'headers.php';
include_once 'config.php';

$data = json_decode(file_get_contents("php://input"));

if(!empty($data->email) && !empty($data->code)){
    $sql = "UPDATE users SET is_verified = 1 WHERE email = :email AND verification_code = :code";
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':email', $data->email);
    $stmt->bindParam(':code', $data->code);

    if($stmt->execute() && $stmt->rowCount() > 0){
        http_response_code(200);
        echo json_encode(array("message" => "Account verified."));
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "Verification failed. Invalid email or code."));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data."));
}
?>